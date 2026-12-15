import { DateTime } from 'luxon'
import logger from '@adonisjs/core/services/logger'
import Package from '#models/package'
import { mapWithConcurrency } from '#services/http_client'
import { fetchNpmPackage, type NpmPackage } from '#services/npm_client'
import { fetchVulnerabilities, type Severity, type Vulnerability } from '#services/osv_client'
import {
  computeHealthScore,
  getFlags,
  getStatus,
  parseDependencies,
  sortByUrgency,
  type DependencyFlags,
  type DependencyStatus,
  type PackageJson,
} from '#services/dependency_rules'

export type AnalyzedDependency = {
  /**
   * Présent seulement pour un projet enregistré (sert à charger les releases).
   */
  packageUuid?: string
  name: string
  versionRange: string
  isDev: boolean
  installedVersion: string | null
  latestVersion: string | null
  lastPublishedAt: string | null
  deprecatedMessage: string | null
  repositoryUrl: string | null
  status: DependencyStatus
  worstSeverity: Severity | null
  vulnerabilities: Vulnerability[]
}

export type AnalysisResult = {
  /**
   * Packages réellement interrogés sur npm (hors cache), pour dater le cache.
   */
  refreshed?: string[]
  healthScore: number
  counts: Record<DependencyStatus, number>
  dependencies: AnalyzedDependency[]
}

async function fetchAllVulnerabilities(queries: { name: string; version: string }[]) {
  try {
    return await fetchVulnerabilities(queries)
  } catch (error) {
    logger.error({ err: error }, 'OSV query failed')
    return null
  }
}

const NPM_CACHE_TTL = { hours: 6 }

/**
 * Données npm de moins de 6 h lues depuis la table `packages` (MVP §6). Les failles,
 * elles, sont toujours redemandées à OSV : le cache ne contient que celles déjà
 * vues pour d'autres versions.
 */
export async function getCachedNpmPackages(names: string[]) {
  if (names.length === 0) return new Map<string, NpmPackage>()

  const packages = await Package.query()
    .whereIn('name', names)
    .whereNotNull('latestVersion')
    .where('lastCheckedAt', '>', DateTime.now().minus(NPM_CACHE_TTL).toSQL()!)

  return new Map(
    packages.map((pkg): [string, NpmPackage] => [
      pkg.name,
      {
        name: pkg.name,
        latestVersion: pkg.latestVersion!,
        lastPublishedAt: pkg.lastPublishedAt?.toJSDate() ?? null,
        deprecated: pkg.deprecated,
        deprecatedMessage: pkg.deprecatedMessage,
        repositoryUrl: pkg.repositoryUrl,
      },
    ])
  )
}

/**
 * `fresh` ignore le cache npm : le job quotidien en a besoin pour détecter les changements.
 */
export async function analyzePackageJson(
  packageJson: PackageJson,
  { fresh = false }: { fresh?: boolean } = {}
): Promise<AnalysisResult> {
  const parsed = parseDependencies(packageJson)
  const supported = parsed.filter((dep) => dep.installedVersion !== null)

  const names = [...new Set(supported.map((dep) => dep.name))]
  const cached = fresh ? new Map<string, NpmPackage>() : await getCachedNpmPackages(names)

  const [npmResults, vulnerabilities] = await Promise.all([
    mapWithConcurrency(names, 8, async (name) => {
      const cachedPackage = cached.get(name)
      if (cachedPackage) return cachedPackage
      try {
        return await fetchNpmPackage(name)
      } catch (error) {
        logger.error({ err: error, name }, 'npm registry fetch failed')
        return null
      }
    }),
    fetchAllVulnerabilities(
      supported.map((dep) => ({ name: dep.name, version: dep.installedVersion! }))
    ),
  ])

  const npmByName = new Map(names.map((name, index) => [name, npmResults[index]]))
  const vulnsByDep = new Map(supported.map((dep, index) => [dep, vulnerabilities?.[index] ?? null]))

  const analyzed = parsed.map((dep) => {
    const npm: NpmPackage | null | undefined = npmByName.get(dep.name)
    const vulns = vulnsByDep.get(dep)
    const flags: DependencyFlags | null =
      dep.installedVersion && npm && vulns
        ? getFlags({
            installedVersion: dep.installedVersion,
            latestVersion: npm.latestVersion,
            lastPublishedAt: npm.lastPublishedAt,
            deprecated: npm.deprecated,
            severities: vulns.map((vuln) => vuln.severity),
          })
        : null

    const status: DependencyStatus = flags
      ? getStatus(flags)
      : dep.installedVersion
        ? 'error'
        : 'unsupported'

    return {
      flags,
      dependency: {
        name: dep.name,
        versionRange: dep.versionRange,
        isDev: dep.isDev,
        installedVersion: dep.installedVersion,
        latestVersion: npm?.latestVersion ?? null,
        lastPublishedAt: npm?.lastPublishedAt?.toISOString() ?? null,
        deprecatedMessage: npm?.deprecatedMessage ?? null,
        repositoryUrl: npm?.repositoryUrl ?? null,
        status,
        worstSeverity: flags?.worstSeverity ?? null,
        vulnerabilities: vulns ?? [],
      },
    }
  })

  const counts = {
    vulnerable: 0,
    deprecated: 0,
    major: 0,
    abandoned: 0,
    minor: 0,
    ok: 0,
    unsupported: 0,
    error: 0,
  }
  for (const { dependency } of analyzed) counts[dependency.status]++

  return {
    refreshed: names.filter((name) => !cached.has(name) && npmByName.get(name)),
    healthScore: computeHealthScore(
      analyzed.map(({ dependency, flags }) => ({ isDev: dependency.isDev, flags }))
    ),
    counts,
    dependencies: sortByUrgency(analyzed.map(({ dependency }) => dependency)),
  }
}
