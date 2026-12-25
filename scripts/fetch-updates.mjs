#!/usr/bin/env node
/**
 * Refreshes src/data/updates.json from browser-control-mcp's CHANGELOG and
 * GitHub releases. The file is written only when its entries change, so a
 * build leaves no diff behind.
 *
 * Runs before every build. A failed fetch keeps the committed feed and does
 * not break the build; scripts/sync-release-feed.mjs is the strict variant.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from './load-ts.mjs'
import { buildEntries, sameEntries } from './release-feed.mjs'

const REPO = 'raultov/browser-control-mcp'
export const FEED_FILE = join(ROOT, 'src', 'data', 'updates.json')

async function get(url, accept) {
  // GitHub allows 60 anonymous requests an hour per IP. CI passes its token,
  // because its runners share theirs.
  const token = process.env.GITHUB_TOKEN?.trim()
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'browser-control-site',
      Accept: accept,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`)
  return response
}

export async function fetchFeed() {
  const [changelog, releases] = await Promise.all([
    get(`https://raw.githubusercontent.com/${REPO}/master/CHANGELOG.md`, 'text/plain').then((r) =>
      r.text(),
    ),
    get(
      `https://api.github.com/repos/${REPO}/releases?per_page=50`,
      'application/vnd.github+json',
    ).then((r) => r.json()),
  ])
  return { updatedAt: new Date().toISOString(), entries: buildEntries(changelog, releases) }
}

export async function readFeed() {
  try {
    return JSON.parse(await readFile(FEED_FILE, 'utf-8'))
  } catch {
    return null
  }
}

export const writeFeed = (feed) =>
  writeFile(FEED_FILE, `${JSON.stringify(feed, null, 2)}\n`, 'utf-8')

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const current = await readFeed()
  try {
    const feed = await fetchFeed()
    if (sameEntries(current, feed)) {
      console.log('[fetch-updates] The release feed is up to date')
    } else {
      await writeFeed(feed)
      console.log(`[fetch-updates] Wrote ${feed.entries.length} releases to ${FEED_FILE}`)
    }
  } catch (error) {
    console.warn(`[fetch-updates] ${error.message}`)
    if (current) console.warn('[fetch-updates] Keeping the committed release feed')
    else process.exitCode = 1
  }
}
