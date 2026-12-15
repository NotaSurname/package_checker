import semver from 'semver'
import { fetchJson, mapWithConcurrency } from '#services/http_client'

export type Severity = 'critical' | 'high' | 'moderate' | 'low' | 'unknown'

/**
 * Plage touchée par une faille : `introduced` inclus, `fixed` exclu, `lastAffected` inclus.
 */
export type AffectedRange = {
  introduced: string | null
  fixed: string | null
  lastAffected: string | null
}

export type Vulnerability = {
  osvId: string
  severity: Severity
  summary: string
  fixedVersion: string | null
  affectedRanges: AffectedRange[]
  url: string
}

type OsvQuery = { name: string; version: string }

type OsvBatchResponse = { results: { vulns?: { id: string }[] }[] }

export type OsvVuln = {
  id: string
  summary?: string
  details?: string
  database_specific?: { severity?: string }
  affected?: {
    package?: { name: string; ecosystem: string }
    ranges?: {
      type?: string
      events: { introduced?: string; fixed?: string; last_affected?: string }[]
    }[]
  }[]
}

const SEVERITIES: Severity[] = ['critical', 'high', 'moderate', 'low']

function toSeverity(raw: string | undefined): Severity {
  const value = raw?.toLowerCase()
  if (value === 'medium') return 'moderate'
  return SEVERITIES.find((severity) => severity === value) ?? 'unknown'
}

function findFixedVersion(vuln: OsvVuln, query: OsvQuery): string | null {
  const fixed = (vuln.affected ?? [])
    .filter((affected) => affected.package?.name === query.name)
    .flatMap((affected) => affected.ranges ?? [])
    .flatMap((range) => range.events)
    .map((event) => event.fixed)
    .filter((version): version is string => !!version && !!semver.valid(version))
    .filter((version) => semver.gt(version, query.version))
    .sort(semver.compare)

  return fixed[0] ?? null
}

/**
 * OSV décrit chaque plage comme une suite d'événements (introduced, fixed, last_affected).
 * On les regroupe en paires pour pouvoir retester une autre version plus tard sans rappeler OSV.
 */
export function toAffectedRanges(vuln: OsvVuln, name: string): AffectedRange[] {
  const ranges: AffectedRange[] = []

  const osvRanges = (vuln.affected ?? [])
    .filter((affected) => affected.package?.name === name)
    .flatMap((affected) => affected.ranges ?? [])
    .filter(({ type }) => type !== 'GIT')

  for (const { events } of osvRanges) {
    let current: AffectedRange | null = null
    for (const event of events) {
      if (event.introduced !== undefined) {
        current = { introduced: event.introduced, fixed: null, lastAffected: null }
        ranges.push(current)
      } else if (current && event.fixed !== undefined) {
        current.fixed = event.fixed
        current = null
      } else if (current && event.last_affected !== undefined) {
        current.lastAffected = event.last_affected
        current = null
      }
    }
  }

  return ranges
}

/**
 * Returns, for each query (same order), the vulnerabilities affecting that exact version.
 */
export async function fetchVulnerabilities(queries: OsvQuery[]): Promise<Vulnerability[][]> {
  if (queries.length === 0) return []

  // shortcut: ignores OSV pagination (next_page_token), only hit with >1000 vulns per package
  const batch = await fetchJson<OsvBatchResponse>('https://api.osv.dev/v1/querybatch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      queries: queries.map(({ name, version }) => ({
        package: { name, ecosystem: 'npm' },
        version,
      })),
    }),
  })

  const ids = [...new Set(batch.results.flatMap((result) => (result.vulns ?? []).map((v) => v.id)))]
  const details = await mapWithConcurrency(ids, 8, (id) =>
    fetchJson<OsvVuln>(`https://api.osv.dev/v1/vulns/${encodeURIComponent(id)}`)
  )
  const byId = new Map(details.map((vuln) => [vuln.id, vuln]))

  return queries.map((query, index) =>
    (batch.results[index]?.vulns ?? []).flatMap(({ id }) => {
      const vuln = byId.get(id)
      if (!vuln) return []
      return {
        osvId: id,
        severity: toSeverity(vuln.database_specific?.severity),
        summary: vuln.summary ?? vuln.details?.slice(0, 280) ?? '',
        fixedVersion: findFixedVersion(vuln, query),
        affectedRanges: toAffectedRanges(vuln, query.name),
        url: `https://osv.dev/vulnerability/${id}`,
      }
    })
  )
}
