import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildEntries,
  bumpPatch,
  commitMessage,
  hasVersion,
  sameEntries,
} from '../scripts/release-feed.mjs'

const CHANGELOG = `## [1.3.0] - 2026-12-24

Written down, not released yet.

## [1.2.0] - 2026-12-23

Two fixes.

## [1.1.0] - 2026-12-22

A draft.

## [1.0.0] - 2026-12-21

The first one.
`
const release = (tag, extra = {}) => ({
  tag_name: tag,
  html_url: `https://example.com/${tag}`,
  draft: false,
  prerelease: false,
  ...extra,
})
const RELEASES = [
  release('v1.2.0'),
  release('v1.1.0', { draft: true }),
  release('v1.0.0'),
  release('v1.3.0', { prerelease: true }),
]

describe('buildEntries', () => {
  it('lists only the versions with a published stable release', () => {
    const entries = buildEntries(CHANGELOG, RELEASES)
    assert.deepEqual(
      entries.map(({ version, url }) => [version, url]),
      [
        ['1.2.0', 'https://example.com/v1.2.0'],
        ['1.0.0', 'https://example.com/v1.0.0'],
      ],
    )
  })

  it('keeps the newest ones up to the limit', () => {
    assert.deepEqual(
      buildEntries(CHANGELOG, RELEASES, 1).map((entry) => entry.version),
      ['1.2.0'],
    )
  })

  it('fails instead of publishing an empty feed', () => {
    assert.throws(() => buildEntries(CHANGELOG, []), /No released version/)
    assert.throws(() => buildEntries('# Another format', RELEASES), /No released version/)
  })
})

describe('sameEntries', () => {
  const feed = { updatedAt: 'a', entries: [{ version: '1.0.0' }] }

  it('ignores when the feed was updated', () => {
    assert.equal(sameEntries(feed, { ...feed, updatedAt: 'b' }), true)
  })

  it('sees a new or an edited entry', () => {
    assert.equal(sameEntries(feed, { entries: [{ version: '1.0.1' }] }), false)
    assert.equal(sameEntries(null, feed), false)
  })
})

describe('hasVersion', () => {
  const feed = { entries: [{ version: '1.2.0' }] }

  it('takes a version or its tag', () => {
    assert.equal(hasVersion(feed, '1.2.0'), true)
    assert.equal(hasVersion(feed, ' v1.2.0 '), true)
  })

  it('is false for another version, an empty one or no feed', () => {
    assert.equal(hasVersion(feed, '1.2.1'), false)
    assert.equal(hasVersion(feed, ''), false)
    assert.equal(hasVersion(null, '1.2.0'), false)
  })
})

describe('bumpPatch', () => {
  it('increments the last number', () => {
    assert.equal(bumpPatch('0.1.9'), '0.1.10')
  })

  it('rejects anything but x.y.z', () => {
    for (const version of ['0.1', 'v0.1.0', '0.1.0-rc.1', undefined]) {
      assert.throws(() => bumpPatch(version), /Not an x\.y\.z version/)
    }
  })
})

describe('commitMessage', () => {
  const feed = (version) => ({ entries: [{ version }] })

  it('names a new release', () => {
    assert.equal(
      commitMessage(feed('1.2.0'), feed('1.2.1'), '0.1.4'),
      'feat(releases): update to browser-control-mcp v1.2.1, bump to v0.1.4',
    )
  })

  it('says so when only the notes changed', () => {
    assert.equal(
      commitMessage(feed('1.2.0'), feed('1.2.0'), '0.1.4'),
      'feat(releases): refresh the release notes, bump to v0.1.4',
    )
  })
})
