import semver from 'semver'
import { fetchJson, mapWithConcurrency } from '#services/http_client'

export type Severity = 'critical' | 'high' | 'moderate' | 'low' | 'unknown'

export type Vulnerability = {
  osvId: string
  severity: Severity
  summary: string
  fixedVersion: string | null
  url: string
}

type OsvQuery = { name: string; version: string }

type OsvBatchResponse = { results: { vulns?: { id: string }[] }[] }

type OsvVuln = {
  id: string
  summary?: string
  details?: string
  database_specific?: { severity?: string }
  affected?: {
    package?: { name: string; ecosystem: string }
    ranges?: { events: { fixed?: string }[] }[]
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
        url: `https://osv.dev/vulnerability/${id}`,
      }
    })
  )
}
