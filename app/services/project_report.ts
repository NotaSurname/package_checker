import type Project from '#models/project'
import {
  getWorstSeverity,
  isAffected,
  sortByUrgency,
  type DependencyStatus,
} from '#services/dependency_rules'
import type { AnalysisResult, AnalyzedDependency } from '#services/package_analyzer'

/**
 * Reconstruit le rapport d'un projet depuis la base, au même format que l'analyse
 * de démo. Les failles sont stockées par package : on ne garde que celles qui
 * touchent la version installée dans ce projet.
 */
export async function getProjectReport(project: Project): Promise<AnalysisResult> {
  await project.load('dependencies', (query) =>
    query.preload('package', (packageQuery) => packageQuery.preload('vulnerabilities'))
  )

  const dependencies: AnalyzedDependency[] = project.dependencies.map((dependency) => {
    const { installedVersion } = dependency
    const vulnerabilities =
      installedVersion && dependency.status !== 'unsupported'
        ? dependency.package.vulnerabilities
            .filter((vulnerability) => isAffected(vulnerability.affectedRanges, installedVersion))
            .map(({ osvId, severity, summary, fixedVersion, affectedRanges, url }) => ({
              osvId,
              severity,
              summary,
              fixedVersion,
              affectedRanges,
              url,
            }))
        : []

    return {
      packageUuid: dependency.packageUuid,
      name: dependency.package.name,
      versionRange: dependency.versionRange,
      isDev: dependency.isDev,
      installedVersion,
      latestVersion: dependency.package.latestVersion,
      lastPublishedAt: dependency.package.lastPublishedAt?.toISO() ?? null,
      deprecatedMessage: dependency.package.deprecatedMessage,
      repositoryUrl: dependency.package.repositoryUrl,
      status: dependency.status,
      worstSeverity:
        dependency.status === 'vulnerable'
          ? getWorstSeverity(vulnerabilities.map(({ severity }) => severity))
          : null,
      vulnerabilities,
    }
  })

  const counts: Record<DependencyStatus, number> = {
    vulnerable: 0,
    deprecated: 0,
    major: 0,
    abandoned: 0,
    minor: 0,
    ok: 0,
    unsupported: 0,
    error: 0,
  }
  for (const dependency of dependencies) counts[dependency.status]++

  return {
    healthScore: project.healthScore ?? 0,
    counts,
    dependencies: sortByUrgency(dependencies),
  }
}
