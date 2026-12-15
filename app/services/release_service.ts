import semver from 'semver'
import { DateTime } from 'luxon'
import logger from '@adonisjs/core/services/logger'
import type Package from '#models/package'
import Release from '#models/release'
import AiSummary from '#models/ai_summary'
import { fetchGithubReleases, parseGithubRepository } from '#services/github_client'
import { getModel, summarizeChangelog } from '#services/groq_client'

const CACHE_TTL = { hours: 6 }
const MAX_RELEASES = 20

export class NoChangelogError extends Error {}

export type ReleaseData = {
  uuid: string
  version: string
  isMajor: boolean
  publishedAt: string | null
  changelog: string | null
  summary: {
    summary: string
    breakingChanges: string
    recommendedAction: string
    effort: 'low' | 'medium' | 'high'
  } | null
}

/**
 * Une release « majeure » ouvre une nouvelle ligne : X.0.0, hors préversions.
 */
export function isMajorRelease(version: string) {
  return semver.minor(version) === 0 && semver.patch(version) === 0 && !semver.prerelease(version)
}

/**
 * Releases publiées entre la version installée (exclue) et la dernière (incluse),
 * de la plus récente à la plus ancienne.
 */
export function selectReleasesBetween<T extends { version: string }>(
  releases: T[],
  installedVersion: string | null,
  latestVersion: string | null
): T[] {
  return releases
    .filter(({ version }) => !semver.prerelease(version))
    .filter(({ version }) => !installedVersion || semver.gt(version, installedVersion))
    .filter(({ version }) => !latestVersion || semver.lte(version, latestVersion))
    .sort((a, b) => semver.rcompare(a.version, b.version))
    .slice(0, MAX_RELEASES)
}

/**
 * Rafraîchit les releases depuis GitHub si le cache a plus de 6 h. Renvoie false
 * quand GitHub est injoignable ou que le dépôt n'est pas sur GitHub.
 */
export async function refreshReleases(pkg: Package): Promise<boolean> {
  const latest = await Release.query()
    .where('packageUuid', pkg.uuid)
    .orderBy('updatedAt', 'desc')
    .first()
  if (latest && latest.updatedAt > DateTime.now().minus(CACHE_TTL)) return true

  const repository = parseGithubRepository(pkg.repositoryUrl)
  if (!repository) return false

  try {
    const releases = await fetchGithubReleases(repository, pkg.name)
    await Release.updateOrCreateMany(
      ['packageUuid', 'version'],
      releases.map((release) => ({
        packageUuid: pkg.uuid,
        version: release.version,
        isMajor: isMajorRelease(release.version),
        changelog: release.changelog,
        publishedAt: release.publishedAt ? DateTime.fromJSDate(release.publishedAt) : null,
      }))
    )
    return true
  } catch (error) {
    logger.error({ err: error, package: pkg.name }, 'GitHub releases fetch failed')
    return !!latest
  }
}

export async function getReleases(pkg: Package, installedVersion: string | null) {
  const available = await refreshReleases(pkg)
  const releases = await Release.query().where('packageUuid', pkg.uuid).preload('aiSummary')

  return {
    available,
    releases: selectReleasesBetween(releases, installedVersion, pkg.latestVersion).map(
      (release): ReleaseData => ({
        uuid: release.uuid,
        version: release.version,
        isMajor: release.isMajor,
        publishedAt: release.publishedAt?.toISO() ?? null,
        changelog: release.changelog,
        summary: release.aiSummary
          ? {
              summary: release.aiSummary.summary,
              breakingChanges: release.aiSummary.breakingChanges,
              recommendedAction: release.aiSummary.recommendedAction,
              effort: release.aiSummary.effort,
            }
          : null,
      })
    ),
  }
}

/**
 * Lit le résumé en cache ou le génère avec Groq, puis le garde pour tous les utilisateurs.
 */
export async function summarizeRelease(release: Release, packageName: string) {
  await release.load('aiSummary')
  if (release.aiSummary) return release.aiSummary
  if (!release.changelog) throw new NoChangelogError()

  const summary = await summarizeChangelog(packageName, release.version, release.changelog)
  return AiSummary.create({ releaseUuid: release.uuid, model: getModel(), ...summary })
}
