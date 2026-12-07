import semver from 'semver'
import type { Severity } from '#services/osv_client'

export type DependencyStatus =
  'vulnerable' | 'deprecated' | 'major' | 'abandoned' | 'minor' | 'ok' | 'unsupported' | 'error'

export type PackageJson = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

export type ParsedDependency = {
  name: string
  versionRange: string
  installedVersion: string | null
  isDev: boolean
}

export type DependencyFacts = {
  installedVersion: string
  latestVersion: string
  lastPublishedAt: Date | null
  deprecated: boolean
  severities: Severity[]
}

export type DependencyFlags = {
  worstSeverity: Severity | null
  deprecated: boolean
  major: boolean
  minor: boolean
  abandoned: boolean
}

const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'moderate', 'low', 'unknown']
const URGENCY_ORDER: DependencyStatus[] = [
  'vulnerable',
  'deprecated',
  'major',
  'abandoned',
  'minor',
  'ok',
  'error',
  'unsupported',
]
const ABANDONED_AFTER_MS = 365 * 24 * 60 * 60 * 1000

/**
 * Without a lockfile, the installed version is estimated as the lowest version
 * matching the range. Non-semver ranges (git+, file:, link:, workspace:, URLs, npm: aliases) give null.
 */
export function resolveInstalledVersion(range: string): string | null {
  try {
    return semver.minVersion(range)?.version ?? null
  } catch {
    return null
  }
}

export function parseDependencies(packageJson: PackageJson): ParsedDependency[] {
  const toDependencies = (entries: Record<string, string> = {}, isDev: boolean) =>
    Object.entries(entries).map(([name, versionRange]) => ({
      name,
      versionRange,
      installedVersion: resolveInstalledVersion(versionRange),
      isDev,
    }))

  return [
    ...toDependencies(packageJson.dependencies, false),
    ...toDependencies(packageJson.devDependencies, true),
  ]
}

export function getWorstSeverity(severities: Severity[]): Severity | null {
  return SEVERITY_ORDER.find((severity) => severities.includes(severity)) ?? null
}

export function getFlags(facts: DependencyFacts, now = new Date()): DependencyFlags {
  const newer = semver.gt(facts.latestVersion, facts.installedVersion)
  const major = newer && semver.major(facts.latestVersion) > semver.major(facts.installedVersion)

  return {
    worstSeverity: getWorstSeverity(facts.severities),
    deprecated: facts.deprecated,
    major,
    minor: newer && !major,
    abandoned:
      !!facts.lastPublishedAt &&
      now.getTime() - facts.lastPublishedAt.getTime() > ABANDONED_AFTER_MS,
  }
}

export function getStatus(flags: DependencyFlags): DependencyStatus {
  if (flags.worstSeverity) return 'vulnerable'
  if (flags.deprecated) return 'deprecated'
  if (flags.major) return 'major'
  if (flags.abandoned) return 'abandoned'
  if (flags.minor) return 'minor'
  return 'ok'
}

export function getPenalty(flags: DependencyFlags): number {
  let penalty = 0
  if (flags.worstSeverity === 'critical' || flags.worstSeverity === 'high') penalty += 20
  else if (flags.worstSeverity) penalty += 8
  if (flags.deprecated) penalty += 10
  if (flags.major) penalty += 6
  if (flags.abandoned) penalty += 5
  if (flags.minor) penalty += 1
  return penalty
}

/**
 * Dependencies without flags (unsupported or in error) are left out of the score.
 */
export function computeHealthScore(
  dependencies: { isDev: boolean; flags: DependencyFlags | null }[]
) {
  const total = dependencies.reduce(
    (sum, { isDev, flags }) => sum + (flags ? getPenalty(flags) * (isDev ? 0.5 : 1) : 0),
    0
  )
  return Math.max(0, Math.round(100 - total))
}

export function sortByUrgency<
  T extends { status: DependencyStatus; worstSeverity: Severity | null },
>(dependencies: T[]): T[] {
  const rank = (dep: T) =>
    URGENCY_ORDER.indexOf(dep.status) * 10 +
    (dep.worstSeverity ? SEVERITY_ORDER.indexOf(dep.worstSeverity) : 0)

  return dependencies.toSorted((a, b) => rank(a) - rank(b))
}
