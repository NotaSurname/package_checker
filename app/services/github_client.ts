import semver from 'semver'
import env from '#start/env'
import { fetchJson } from '#services/http_client'

export type GithubRepository = { owner: string; repo: string }

export type GithubRelease = {
  version: string
  changelog: string | null
  publishedAt: Date | null
}

type GithubReleaseResponse = {
  tag_name: string
  body: string | null
  draft: boolean
  published_at: string | null
}

/**
 * Le dépôt est déduit du champ `repository` de npm (`git+https://github.com/o/r.git`,
 * `git://github.com/o/r`, `github:o/r`…). Seul GitHub est pris en charge.
 */
export function parseGithubRepository(url: string | null): GithubRepository | null {
  if (!url) return null
  const match = url.match(
    /^(?:github:|.*github\.com[/:])([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#].*)?$/
  )
  return match ? { owner: match[1], repo: match[2] } : null
}

/**
 * Tags usuels : `v1.2.3`, `1.2.3`, ou `nom@1.2.3` dans un monorepo. Dans ce dernier
 * cas, on ignore les tags des autres packages du dépôt.
 */
export function tagToVersion(tag: string, packageName: string): string | null {
  const at = tag.lastIndexOf('@')
  if (at > 0 && tag.slice(0, at) !== packageName) return null
  const version = (at > 0 ? tag.slice(at + 1) : tag).replace(/^v/, '')
  return semver.valid(version)
}

// shortcut: only the first 100 releases, enough for the gap between installed and latest in most cases
export async function fetchGithubReleases(
  { owner, repo }: GithubRepository,
  packageName: string
): Promise<GithubRelease[]> {
  const token = env.get('GITHUB_TOKEN')?.release()
  const releases = await fetchJson<GithubReleaseResponse[]>(
    `https://api.github.com/repos/${owner}/${repo}/releases?per_page=100`,
    {
      headers: {
        'accept': 'application/vnd.github+json',
        'user-agent': 'package_checker',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    }
  )

  return releases
    .filter((release) => !release.draft)
    .flatMap((release) => {
      const version = tagToVersion(release.tag_name, packageName)
      if (!version) return []
      return {
        version,
        changelog: release.body?.trim() || null,
        publishedAt: release.published_at ? new Date(release.published_at) : null,
      }
    })
}
