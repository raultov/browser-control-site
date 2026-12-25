import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseChangelog, truncate } from '../scripts/changelog.mjs'

// Excerpts of browser-control-mcp's CHANGELOG.md, bullets shortened.
const CHANGELOG = `# Changelog

## [Unreleased]

### Added

- Something nobody can install yet.

## [1.20.0-rc.1] - 2026-12-26

A release candidate.

## [1.19.2] - 2026-12-25

One fix, for who runs several servers on one machine: each drives its own
Chrome.

### Fixed

- A server that launches Chrome while another program does the same no longer
  ends up driving that program's Chrome, its tabs and cookies included. The
  port of the new Chrome was picked before launching it.

### Changed

- \`cdp-browser-lite\` 0.4.7, which has the fix.

## [1.19.1] - 2026-12-25

The same server as 1.19.0, which is not on crates.io: its CI failed on
Windows, in two unit tests that raced with their mock. The tests are fixed,
and no tool changes.

## [1.16.0] - 2026-12-22

\`emulate\` on Firefox takes the colour scheme, reduced motion, print media and
network throttling (#366), so a test on a slow network or in the dark theme
runs on both browsers. Firefox's touch and CPU are not emulated.

### Added

- \`emulate\` on Firefox (#366): the colour scheme.

### Fixed

- One thing.
- Another, with a nested list:
  - which is not
  - a change of its own

### Development

- A test nobody outside needs to know about.
`

describe('parseChangelog', () => {
  const releases = parseChangelog(CHANGELOG)
  const [fix, republished, emulate] = releases

  it('keeps stable versions only, in the order of the file', () => {
    assert.deepEqual(
      releases.map(({ version, date }) => [version, date]),
      [
        ['1.19.2', '2026-12-25'],
        ['1.19.1', '2026-12-25'],
        ['1.16.0', '2026-12-22'],
      ],
    )
  })

  it('takes the title from the first sentence and falls back to a bullet for the summary', () => {
    assert.equal(
      fix.title,
      'One fix, for who runs several servers on one machine: each drives its own Chrome',
    )
    assert.match(fix.summary, /^A server that launches Chrome .* before launching it\.$/)
  })

  it('cuts a long first sentence at its colon and goes on in the summary', () => {
    assert.equal(republished.title, 'The same server as 1.19.0, which is not on crates.io')
    assert.match(republished.summary, /^Its CI failed on Windows/)
  })

  it('cuts a long first sentence before ", so" and drops issue numbers', () => {
    assert.equal(
      emulate.title,
      '`emulate` on Firefox takes the colour scheme, reduced motion, print media and network throttling',
    )
    assert.match(emulate.summary, /^So a test on a slow network/)
    assert.doesNotMatch(emulate.title + emulate.summary, /#\d/)
  })

  it('counts top-level changes per type, without the development ones', () => {
    assert.deepEqual(fix.changes, { Fixed: 1, Changed: 1 })
    assert.deepEqual(republished.changes, {})
    assert.deepEqual(emulate.changes, { Added: 1, Fixed: 2 })
  })

  it('rejects a version with nothing to show', () => {
    assert.throws(() => parseChangelog('## [1.0.0] - 2026-01-01\n'), /1\.0\.0 is empty/)
  })
})

describe('truncate', () => {
  it('returns short text as it is', () => {
    assert.equal(truncate('short', 10), 'short')
  })

  it('cuts at a word and adds an ellipsis', () => {
    assert.equal(truncate('one two three four', 12), 'one two…')
  })

  it('never leaves a code span open', () => {
    assert.equal(truncate('run `make compare` twice', 14), 'run…')
  })
})
