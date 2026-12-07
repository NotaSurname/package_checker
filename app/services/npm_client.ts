import { fetchJson } from '#services/http_client'

type RegistryDocument = {
  'dist-tags': { latest?: string }
  'versions': Record<string, { deprecated?: string }>
  'time': Record<string, string>
  'repository'?: string | { url?: string }
}

export type NpmPackage = {
  name: string
  latestVersion: string
  lastPublishedAt: Date | null
  deprecated: boolean
  deprecatedMessage: string | null
  repositoryUrl: string | null
}

// shortcut: fetches the full registry document (can weigh several MB), no cache yet; add the `packages` table cache (6h) in phase 2
export async function fetchNpmPackage(name: string): Promise<NpmPackage> {
  const doc = await fetchJson<RegistryDocument>(
    `https://registry.npmjs.org/${name.replace('/', '%2F')}`
  )
  const latestVersion = doc['dist-tags'].latest
  if (!latestVersion) throw new Error(`No latest version for ${name}`)

  const deprecatedMessage = doc.versions[latestVersion]?.deprecated ?? null
  // a backport on an older line counts as a publication too, so take the most recent date
  const publishedAt = Object.entries(doc.time)
    .filter(([key]) => key !== 'created' && key !== 'modified')
    .map(([, date]) => date)
    .sort()
    .at(-1)
  const repository = typeof doc.repository === 'string' ? doc.repository : doc.repository?.url

  return {
    name,
    latestVersion,
    lastPublishedAt: publishedAt ? new Date(publishedAt) : null,
    deprecated: !!deprecatedMessage,
    deprecatedMessage,
    repositoryUrl: repository ?? null,
  }
}
