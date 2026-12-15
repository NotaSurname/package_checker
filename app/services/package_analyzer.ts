import logger from '@adonisjs/core/services/logger'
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

export async function analyzePackageJson(packageJson: PackageJson): Promise<AnalysisResult> {
  const parsed = parseDependencies(packageJson)
  const supported = parsed.filter((dep) => dep.installedVersion !== null)

  const names = [...new Set(supported.map((dep) => dep.name))]
  const [npmResults, vulnerabilities] = await Promise.all([
    mapWithConcurrency(names, 8, async (name) => {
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
    healthScore: computeHealthScore(
      analyzed.map(({ dependency, flags }) => ({ isDev: dependency.isDev, flags }))
    ),
    counts,
    dependencies: sortByUrgency(analyzed.map(({ dependency }) => dependency)),
  }
}
