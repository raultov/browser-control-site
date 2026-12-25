/**
 * Pure helpers of the release feed (src/data/updates.json). No I/O: see
 * test/release-feed.test.mjs.
 */
import { parseChangelog } from './changelog.mjs'

export const FEED_LIMIT = 6

/**
 * Newest first: the CHANGELOG sections whose version has a published, stable
 * GitHub release. A version written down but not released yet is left out.
 */
export function buildEntries(changelog, releases, limit = FEED_LIMIT) {
  const published = new Map(
    releases
      .filter((release) => !release.draft && !release.prerelease)
      .map((release) => [release.tag_name.replace(/^v/, ''), release.html_url]),
  )
  const entries = parseChangelog(changelog)
    .filter(({ version }) => published.has(version))
    .slice(0, limit)
    .map((entry) => ({ ...entry, url: published.get(entry.version) }))
  if (entries.length === 0) throw new Error('No released version found in the CHANGELOG')
  return entries
}

export const sameEntries = (a, b) =>
  JSON.stringify(a?.entries ?? []) === JSON.stringify(b?.entries ?? [])

export function hasVersion(feed, version) {
  const wanted = String(version ?? '')
    .trim()
    .replace(/^v/, '')
  return (feed?.entries ?? []).some((entry) => entry.version === wanted)
}

/** "0.1.9" -> "0.1.10" */
export function bumpPatch(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(version ?? '').trim())
  if (!match) throw new Error(`Not an x.y.z version: ${version}`)
  return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`
}

export function commitMessage(previous, next, siteVersion) {
  const latest = next.entries[0].version
  const what =
    previous?.entries?.[0]?.version === latest
      ? 'refresh the release notes'
      : `update to browser-control-mcp v${latest}`
  return `feat(releases): ${what}, bump to v${siteVersion}`
}
