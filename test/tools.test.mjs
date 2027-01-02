import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadTs } from '../scripts/load-ts.mjs'

const { portableTools, OUTPUT_BUDGET } = await loadTs('src/toolcore/index.ts')
const { jsonList } = await loadTs('src/toolcore/result.ts')
const { releaseFeed } = await loadTs('src/data/releases.ts')

const call = (name, input = {}) => {
  const result = portableTools.find((tool) => tool.name === name).execute(input)
  return { isError: result.isError, text: result.content[0].text }
}

describe('get-client-config', () => {
  it('says where the configuration goes', () => {
    const { text } = call('get-client-config', { client: 'codex' })
    assert.match(text, /^Append to ~\/\.codex\/config\.toml, then restart the client:/)
    assert.match(text, /args = \["--tool-groups", "debug"\]/)
  })

  it('leaves the debugger out when asked to', () => {
    const { text } = call('get-client-config', { client: 'json', debug: false })
    assert.doesNotMatch(text, /--tool-groups/)
  })

  it('answers a wrong argument with an error the model can act on', () => {
    assert.deepEqual(call('get-client-config', { client: 'emacs' }), {
      isError: true,
      text: 'client must be one of: claude-code, opencode, codex, json.',
    })
    assert.equal(call('get-client-config').isError, true)
    assert.match(call('get-client-config', { client: 'json', debug: 'yes' }).text, /true or false/)
  })
})

describe('get-latest-releases', () => {
  it('gives three by default, newest first', () => {
    const { releases } = JSON.parse(call('get-latest-releases').text)
    assert.deepEqual(
      releases.map(({ version }) => version),
      releaseFeed.entries.slice(0, 3).map(({ version }) => version),
    )
  })

  it('refuses a limit out of range', () => {
    for (const limit of [0, 5, 1.5, '2']) {
      assert.match(call('get-latest-releases', { limit }).text, /whole number from 1 to 4/)
    }
  })
})

describe('compare-with-alternatives', () => {
  it('gives an overview by default, with its date', () => {
    const answer = JSON.parse(call('compare-with-alternatives').text)
    assert.equal(answer.topic, 'overview')
    assert.equal(answer.measured, '2027-01-02')
    assert.deepEqual(answer.columns[0], 'browser-control-mcp 1.22.0')
    for (const [label, cells] of Object.entries(answer.rows)) assert.equal(cells.length, 4, label)
  })

  it('gives the features with their own date, also in the overview', () => {
    const features = JSON.parse(call('compare-with-alternatives', { topic: 'debugging' }).text)
    assert.equal(features.measured, '2026-12-20')
    assert.equal(features.columns[0], 'browser-control-mcp 1.13.0')
    const overview = JSON.parse(call('compare-with-alternatives').text)
    assert.match(
      overview.note,
      /^Features checked on 2026-12-20 with browser-control-mcp 1\.13\.0\. /,
    )
  })

  it('says what the shortened snapshots mean, wherever it gives their size', () => {
    for (const topic of ['overview', 'tokens']) {
      const { text } = call('compare-with-alternatives', { topic })
      assert.match(text, /Long snapshots are cut|Cut, searchable/)
      assert.match(text, /have no text|Without the text/)
    }
  })
})

describe('jsonList', () => {
  it('drops the last items, and says so, rather than break the budget', () => {
    const items = Array.from({ length: 10 }, (_, id) => ({ id, text: 'x'.repeat(300) }))
    const { text } = jsonList(items, (kept) => ({ items: kept })).content[0]
    const answer = JSON.parse(text)
    assert.ok(text.length <= OUTPUT_BUDGET)
    assert.equal(answer.truncated, true)
    assert.deepEqual(
      answer.items.map(({ id }) => id),
      [0, 1, 2, 3],
    )
  })
})

describe('get-install-command, in the page', () => {
  let scrolledTo
  globalThis.document = {
    getElementById: (id) => ({ scrollIntoView: () => (scrolledTo = id) }),
  }

  it('selects the tab it answers for, and scrolls to it', async () => {
    const { getInstallCommand, installStore } = await loadTs('test/fixtures/install-tool.ts')
    const seen = []
    installStore.subscribe(() => seen.push(installStore.getSnapshot()))

    const { text } = getInstallCommand.execute({ platform: 'windows' }).content[0]
    assert.match(text, /npm install -g @raultov\/browser-control-mcp/)
    assert.match(text, /Other methods: msi, powershell, cargo, manual\./)
    assert.deepEqual(seen, ['windows'])
    assert.equal(scrolledTo, 'install-server')
  })

  it('opens the list of methods for one that is not on its tab', async () => {
    const { getInstallCommand } = await loadTs('test/fixtures/install-tool.ts')
    const list = { open: false }
    const { getElementById } = globalThis.document
    globalThis.document.getElementById = (id) =>
      id === 'install-methods' ? list : getElementById(id)

    getInstallCommand.execute({ platform: 'windows', method: 'npm' })
    assert.deepEqual([list.open, scrolledTo], [false, 'install-server'])
    getInstallCommand.execute({ platform: 'windows', method: 'msi' })
    assert.deepEqual([list.open, scrolledTo], [true, 'install-method-msi'])
  })

  it('names the methods a platform has when it lacks the one asked for', async () => {
    const { getInstallCommand } = await loadTs('test/fixtures/install-tool.ts')
    const result = getInstallCommand.execute({ platform: 'docker', method: 'homebrew' })
    assert.equal(result.isError, true)
    assert.equal(result.content[0].text, 'docker has no homebrew. It has: docker.')
  })
})

describe('detectPlatform', () => {
  it('opens the tab of the system of the visitor', async () => {
    const { detectPlatform } = await loadTs('src/state/installStore.ts')
    const agents = {
      windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:162.0) Gecko/20100101 Firefox/162.0',
      macos: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
    }
    for (const [platform, agent] of Object.entries(agents)) {
      assert.equal(detectPlatform(agent), platform)
    }
  })
})
