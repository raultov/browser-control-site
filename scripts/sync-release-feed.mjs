#!/usr/bin/env node
/**
 * The strict variant of fetch-updates.mjs, for .github/workflows/
 * update-release-feed.yml: updates the feed after a release of
 * browser-control-mcp, bumps the version of the site, regenerates the agent
 * assets, and tells the workflow whether there is something to commit.
 *
 * GitHub serves raw files from a cache for some minutes, so with
 * EXPECT_VERSION set it retries until that version shows up. Exits with 1, and
 * leaves the committed files alone, when it cannot get a feed with it.
 */
import { execFileSync } from 'node:child_process'
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fetchFeed, readFeed, writeFeed } from './fetch-updates.mjs'
import { ROOT } from './load-ts.mjs'
import { bumpPatch, commitMessage, hasVersion, sameEntries } from './release-feed.mjs'

const ATTEMPTS = 6
const RETRY_MS = Number(process.env.SYNC_RETRY_MS ?? 60_000)
const expected = process.env.EXPECT_VERSION?.trim()

async function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`)
  console.log(`[sync-release-feed] ${name}=${value}`)
}

async function fetchExpectedFeed() {
  for (let attempt = 1; ; attempt += 1) {
    let problem
    try {
      const feed = await fetchFeed()
      if (!expected || hasVersion(feed, expected)) return feed
      problem = `${expected} is not in the feed yet`
    } catch (error) {
      problem = error.message
    }
    if (attempt === ATTEMPTS) throw new Error(`${problem}, after ${ATTEMPTS} attempts`)
    console.warn(`[sync-release-feed] ${problem}; trying again in ${RETRY_MS / 1000} s`)
    await sleep(RETRY_MS)
  }
}

const previous = await readFeed()
const feed = await fetchExpectedFeed().catch((error) => {
  console.error(`[sync-release-feed] ${error.message}`)
  process.exit(1)
})

if (sameEntries(previous, feed)) {
  await setOutput('changed', false)
} else {
  await writeFeed(feed)

  const packageFile = join(ROOT, 'package.json')
  const manifest = await readFile(packageFile, 'utf-8')
  const { version } = JSON.parse(manifest)
  const next = bumpPatch(version)
  await writeFile(packageFile, manifest.replace(`"version": "${version}"`, `"version": "${next}"`))

  execFileSync(process.execPath, [join(ROOT, 'scripts', 'generate-agent-assets.mjs')], {
    stdio: 'inherit',
  })
  await setOutput('changed', true)
  await setOutput('message', commitMessage(previous, feed, next))
}
