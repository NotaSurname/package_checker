import semver from 'semver'
import { DateTime } from 'luxon'
import logger from '@adonisjs/core/services/logger'
import Event, { type EventPayload, type EventType } from '#models/event'
import Project from '#models/project'
import type Vulnerability from '#models/vulnerability'
import { scanProject } from '#services/project_scanner'
import { refreshReleases } from '#services/release_service'
import { isAffected, toPackageJson } from '#services/dependency_rules'

export type PackageSnapshot = {
  latestVersion: string | null
  deprecated: boolean
  deprecatedMessage: string | null
}

export type DetectedEvent = { type: EventType; payload: EventPayload }

/**
 * Compare l'état d'un package avant et après le rafraîchissement, pour une version installée.
 * Les nouvelles failles sont calculées à part (elles dépendent de la date du dernier scan).
 */
export function detectPackageChanges(
  installedVersion: string,
  before: PackageSnapshot,
  after: PackageSnapshot
): DetectedEvent[] {
  const events: DetectedEvent[] = []
  const { latestVersion } = after

  if (
    latestVersion &&
    semver.valid(latestVersion) &&
    semver.major(latestVersion) > semver.major(installedVersion) &&
    (!before.latestVersion ||
      !semver.valid(before.latestVersion) ||
      semver.major(latestVersion) > semver.major(before.latestVersion))
  ) {
    events.push({
      type: 'new_major',
      payload: { version: latestVersion, previousVersion: before.latestVersion },
    })
  }

  if (!before.deprecated && after.deprecated) {
    events.push({ type: 'deprecated', payload: { message: after.deprecatedMessage } })
  }

  return events
}

/**
 * Vérifie avant insertion qu'un événement identique n'existe pas déjà (MVP §7).
 */
async function createEventOnce(projectUuid: string, packageUuid: string, event: DetectedEvent) {
  const query = Event.query()
    .where('projectUuid', projectUuid)
    .where('packageUuid', packageUuid)
    .where('type', event.type)

  if ('osvId' in event.payload) query.whereRaw(`payload->>'osvId' = ?`, [event.payload.osvId])
  if ('version' in event.payload) query.whereRaw(`payload->>'version' = ?`, [event.payload.version])

  if (await query.first()) return false
  await Event.create({ projectUuid, packageUuid, ...event })
  return true
}

/**
 * Le job quotidien (MVP §7) : rafraîchit chaque projet, puis crée un événement pour
 * chaque nouvelle faille, nouvelle version majeure ou dépréciation qui le concerne.
 */
export async function scanAllProjects() {
  const projects = await Project.query().preload('dependencies', (query) =>
    query.preload('package')
  )

  // the snapshot is taken before any refresh, since several projects share the same packages
  const snapshots = new Map<string, PackageSnapshot>()
  for (const dependency of projects.flatMap((project) => project.dependencies)) {
    const { uuid, latestVersion, deprecated, deprecatedMessage } = dependency.package
    snapshots.set(uuid, { latestVersion, deprecated, deprecatedMessage })
  }

  const stats = { projects: 0, failed: 0, events: 0 }

  for (const project of projects) {
    const previousScanAt = project.lastScannedAt ?? DateTime.fromMillis(0)

    try {
      // shortcut: each project is re-analyzed on its own, so a package shared by N projects is fetched N times
      await scanProject(
        toPackageJson(
          project.dependencies.map(({ package: pkg, versionRange, isDev }) => ({
            name: pkg.name,
            versionRange,
            isDev,
          }))
        ),
        project,
        { fresh: true }
      )
    } catch (error) {
      stats.failed++
      logger.error({ err: error, project: project.uuid }, 'scheduled project scan failed')
      continue
    }

    await project.load('dependencies', (query) =>
      query.preload('package', (packageQuery) => packageQuery.preload('vulnerabilities'))
    )

    for (const dependency of project.dependencies) {
      const { installedVersion, package: pkg } = dependency
      const before = snapshots.get(pkg.uuid)
      if (!installedVersion || !before) continue

      const newVulnerabilities = pkg.vulnerabilities.filter(
        (vulnerability: Vulnerability) =>
          vulnerability.createdAt > previousScanAt &&
          isAffected(vulnerability.affectedRanges, installedVersion)
      )

      const events: DetectedEvent[] = [
        ...newVulnerabilities.map(({ osvId, severity, summary, fixedVersion }): DetectedEvent => ({
          type: 'new_cve',
          payload: { osvId, severity, summary, fixedVersion },
        })),
        ...detectPackageChanges(installedVersion, before, pkg),
      ]

      for (const event of events) {
        if (await createEventOnce(project.uuid, pkg.uuid, event)) stats.events++
      }

      if (events.some(({ type }) => type === 'new_major')) {
        await refreshReleases(pkg)
      }
    }

    stats.projects++
  }

  return stats
}
