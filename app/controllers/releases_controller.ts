import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import Project from '#models/project'
import Release from '#models/release'
import ProjectDependency from '#models/project_dependency'
import { AiQuotaError, AiUnavailableError } from '#services/groq_client'
import { getReleases, NoChangelogError, summarizeRelease } from '#services/release_service'

/**
 * Le package doit appartenir à un projet de l'utilisateur, sinon 404.
 */
async function findOwnedDependency({ params, auth }: HttpContext, packageUuid: string) {
  const project = await Project.query()
    .where('uuid', params.uuid)
    .where('userUuid', auth.getUserOrFail().uuid)
    .firstOrFail()

  return ProjectDependency.query()
    .where('projectUuid', project.uuid)
    .where('packageUuid', packageUuid)
    .preload('package')
    .firstOrFail()
}

export default class ReleasesController {
  async index(ctx: HttpContext) {
    const dependency = await findOwnedDependency(ctx, ctx.params.packageUuid)
    return ctx.response.json(await getReleases(dependency.package, dependency.installedVersion))
  }

  async summarize(ctx: HttpContext) {
    const { params, response, auth } = ctx
    const release = await Release.findOrFail(params.releaseUuid)
    const dependency = await findOwnedDependency(ctx, release.packageUuid)

    const summaryLimiter = limiter.use({ requests: 10, duration: '10 mins' })
    const key = `ai_summary_${auth.getUserOrFail().uuid}`

    try {
      const summary = await summaryLimiter.attempt(key, () =>
        summarizeRelease(release, dependency.package.name)
      )
      if (!summary) {
        const minutes = Math.ceil((await summaryLimiter.availableIn(key)) / 60)
        return response
          .status(429)
          .json({ message: `Trop de résumés demandés. Réessaie dans ${minutes} min.` })
      }

      return response.json({
        summary: summary.summary,
        breakingChanges: summary.breakingChanges,
        recommendedAction: summary.recommendedAction,
        effort: summary.effort,
      })
    } catch (error) {
      if (error instanceof AiQuotaError) {
        return response
          .status(429)
          .json({ message: 'Quota IA atteint, réessaie dans quelques minutes.' })
      }
      if (error instanceof NoChangelogError) {
        return response
          .status(422)
          .json({ message: 'Cette release n’a pas de changelog à résumer.' })
      }
      if (error instanceof AiUnavailableError) {
        ctx.logger.error({ err: error }, 'AI summary failed')
        return response.status(503).json({ message: 'Résumé indisponible pour le moment.' })
      }
      throw error
    }
  }
}
