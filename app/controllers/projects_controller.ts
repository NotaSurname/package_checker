import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import logger from '@adonisjs/core/services/logger'
import Project from '#models/project'
import { scanProject } from '#services/project_scanner'
import { getProjectReport } from '#services/project_report'
import { toPackageJson } from '#services/dependency_rules'
import { createProjectValidator, updateProjectValidator } from '#validators/project'

const RESCAN_COOLDOWN = { minutes: 10 }

/**
 * Chaque analyse interroge npm et OSV pour jusqu'à 200 packages : on limite
 * les créations et les imports par utilisateur.
 */
const scanLimiter = () => limiter.use({ requests: 10, duration: '10 mins' })

/**
 * Filtré par propriétaire : le projet d'un autre utilisateur renvoie une 404 (MVP §3.3).
 */
function findOwnedProject({ params, auth }: HttpContext) {
  return Project.query()
    .where('uuid', params.uuid)
    .where('userUuid', auth.getUserOrFail().uuid)
    .firstOrFail()
}

export default class ProjectsController {
  async index({ inertia }: HttpContext) {
    return inertia.render('projects/index', {})
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('projects/create', {})
  }

  async store({ request, response, auth, session }: HttpContext) {
    const user = auth.getUserOrFail()
    const { name, content } = await request.validateUsing(createProjectValidator, {
      meta: { userUuid: user.uuid },
    })
    const key = `project_scan_${user.uuid}`

    try {
      const project = await scanLimiter().attempt(key, () =>
        scanProject(content, { userUuid: user.uuid, name })
      )

      if (!project) {
        const minutes = Math.ceil((await scanLimiter().availableIn(key)) / 60)
        session.flash('error', `Trop d’analyses d’affilée. Réessaie dans ${minutes} min.`)
        return response.redirect().back()
      }

      session.flash('success', `Projet « ${project.name} » créé et analysé.`)
      return response.redirect().toRoute('projects.show', { uuid: project.uuid })
    } catch (error) {
      logger.error({ err: error }, 'project creation failed')
      session.flash('error', 'L’analyse a échoué. Réessaie dans quelques instants.')
      return response.redirect().back()
    }
  }

  async show(ctx: HttpContext) {
    const project = await findOwnedProject(ctx)

    return ctx.inertia.render('projects/show', {
      project: {
        uuid: project.uuid,
        name: project.name,
        lastScannedAt: project.lastScannedAt?.toISO() ?? null,
        nextRescanAt: project.lastScannedAt?.plus(RESCAN_COOLDOWN).toISO() ?? null,
      },
      report: await getProjectReport(project),
    })
  }

  async rescan(ctx: HttpContext) {
    const { response, session } = ctx
    const project = await findOwnedProject(ctx)

    const nextRescanAt = project.lastScannedAt?.plus(RESCAN_COOLDOWN)
    if (nextRescanAt && nextRescanAt > DateTime.now()) {
      const minutes = Math.ceil(nextRescanAt.diffNow('minutes').minutes)
      session.flash('error', `Ce projet vient d’être analysé. Réessaie dans ${minutes} min.`)
      return response.redirect().back()
    }

    try {
      await project.load('dependencies', (query) => query.preload('package'))
      const packageJson = toPackageJson(
        project.dependencies.map(({ package: pkg, versionRange, isDev }) => ({
          name: pkg.name,
          versionRange,
          isDev,
        }))
      )
      await scanProject(packageJson, project)
      session.flash('success', 'Analyse relancée, les résultats sont à jour.')
    } catch (error) {
      logger.error({ err: error, project: project.uuid }, 'project rescan failed')
      session.flash('error', 'L’analyse a échoué. Réessaie dans quelques instants.')
    }

    return response.redirect().back()
  }

  async edit(ctx: HttpContext) {
    const project = await findOwnedProject(ctx)
    return ctx.inertia.render('projects/edit', {
      project: { uuid: project.uuid, name: project.name },
    })
  }

  async update(ctx: HttpContext) {
    const { request, response, session, auth } = ctx
    const project = await findOwnedProject(ctx)
    const { name, content } = await request.validateUsing(updateProjectValidator, {
      meta: { userUuid: project.userUuid, projectUuid: project.uuid },
    })

    project.merge({ name })

    if (!content) {
      await project.save()
      session.flash('success', 'Projet renommé.')
      return response.redirect().toRoute('projects.show', { uuid: project.uuid })
    }

    const key = `project_scan_${auth.getUserOrFail().uuid}`
    try {
      const scanned = await scanLimiter().attempt(key, () => scanProject(content, project))
      if (!scanned) {
        const minutes = Math.ceil((await scanLimiter().availableIn(key)) / 60)
        session.flash('error', `Trop d’analyses d’affilée. Réessaie dans ${minutes} min.`)
        return response.redirect().back()
      }
    } catch (error) {
      logger.error({ err: error, project: project.uuid }, 'project update failed')
      session.flash('error', 'L’analyse a échoué. Réessaie dans quelques instants.')
      return response.redirect().back()
    }

    session.flash('success', 'package.json mis à jour et projet réanalysé.')
    return response.redirect().toRoute('projects.show', { uuid: project.uuid })
  }

  async destroy(ctx: HttpContext) {
    const project = await findOwnedProject(ctx)
    await project.delete()

    ctx.session.flash('success', `Projet « ${project.name} » supprimé.`)
    return ctx.response.redirect().toRoute('projects.index')
  }
}
