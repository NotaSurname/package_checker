import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import Package from '#models/package'
import Project from '#models/project'
import Vulnerability from '#models/vulnerability'
import { analyzePackageJson, type AnalysisResult } from '#services/package_analyzer'
import type { PackageJson } from '#services/dependency_rules'

/**
 * Met à jour le cache global (packages et failles) avec le résultat d'une analyse.
 * Les dépendances en erreur ou non supportées créent la ligne du package sans écraser
 * des données npm déjà présentes.
 */
async function savePackageCache(result: AnalysisResult, trx: TransactionClientContract) {
  const now = DateTime.now()
  const names = [...new Set(result.dependencies.map((dependency) => dependency.name))]

  const existing = await Package.query({ client: trx }).whereIn('name', names)
  const missing = names.filter((name) => !existing.some((pkg) => pkg.name === name))
  if (missing.length > 0) {
    await Package.createMany(
      missing.map((name) => ({ name, ecosystem: 'npm' as const, deprecated: false })),
      { client: trx }
    )
  }

  const fetched = result.dependencies.filter((dependency) => dependency.latestVersion)
  await Package.updateOrCreateMany(
    'name',
    fetched.map((dependency) => ({
      name: dependency.name,
      ecosystem: 'npm' as const,
      latestVersion: dependency.latestVersion,
      lastPublishedAt: dependency.lastPublishedAt
        ? DateTime.fromISO(dependency.lastPublishedAt)
        : null,
      deprecated: !!dependency.deprecatedMessage,
      deprecatedMessage: dependency.deprecatedMessage,
      repositoryUrl: dependency.repositoryUrl,
      ...(result.refreshed?.includes(dependency.name) ? { lastCheckedAt: now } : {}),
    })),
    { client: trx }
  )

  const packages = await Package.query({ client: trx }).whereIn('name', names)
  const uuidByName = new Map(packages.map((pkg) => [pkg.name, pkg.uuid]))

  const vulnerabilities = new Map(
    result.dependencies.flatMap((dependency) =>
      dependency.vulnerabilities.map((vulnerability) => [
        vulnerability.osvId,
        {
          packageUuid: uuidByName.get(dependency.name)!,
          osvId: vulnerability.osvId,
          severity: vulnerability.severity,
          affectedRanges: vulnerability.affectedRanges,
          fixedVersion: vulnerability.fixedVersion,
          summary: vulnerability.summary,
          url: vulnerability.url,
        },
      ])
    )
  )
  if (vulnerabilities.size > 0) {
    await Vulnerability.updateOrCreateMany('osvId', [...vulnerabilities.values()], {
      client: trx,
    })
  }

  return uuidByName
}

/**
 * Analyse le package.json, puis remplace les dépendances du projet par le nouveau résultat.
 * Les appels réseau ont lieu avant la transaction pour ne pas la garder ouverte plusieurs secondes.
 */
export async function scanProject(
  packageJson: PackageJson,
  project: { userUuid: string; name: string } | Project,
  { fresh = false }: { fresh?: boolean } = {}
) {
  const result = await analyzePackageJson(packageJson, { fresh })

  return db.transaction(async (trx) => {
    const uuidByName = await savePackageCache(result, trx)

    const saved =
      project instanceof Project
        ? project.useTransaction(trx)
        : await Project.create(project, { client: trx })

    saved.healthScore = result.healthScore
    saved.lastScannedAt = DateTime.now()
    await saved.save()

    await saved.related('dependencies').query().delete()
    await saved.related('dependencies').createMany(
      result.dependencies.map((dependency) => ({
        packageUuid: uuidByName.get(dependency.name)!,
        versionRange: dependency.versionRange,
        installedVersion: dependency.installedVersion,
        isDev: dependency.isDev,
        status: dependency.status,
      }))
    )

    return saved
  })
}
