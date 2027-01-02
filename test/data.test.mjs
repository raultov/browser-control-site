import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadTs } from '../scripts/load-ts.mjs'

const { defaultTools, defaultToolCount, toolGroups, optInToolCount } =
  await loadTs('src/data/tools.ts')
const { allRows, charts, checked, comparisonTables, figure, findRow, measured, servers } =
  await loadTs('src/data/comparison.ts')
const { installMethods, platforms, onePromptInstall } = await loadTs('src/data/install.ts')
const { clientConfig, clientIds } = await loadTs('src/data/clients.ts')
const { releaseFeed } = await loadTs('src/data/releases.ts')
const { sessionSteps, sessionCode } = await loadTs('src/data/session.ts')
const { jsonLd } = await loadTs('src/seo/head.ts')

describe('tools', () => {
  it('has 31 tools by default and 60 in total, as the server lists them', () => {
    assert.equal(defaultToolCount, 31)
    assert.equal(defaultToolCount + optInToolCount, 60)
  })

  it('names each tool once', () => {
    const names = [...defaultTools, ...toolGroups].flatMap((set) => set.tools)
    assert.equal(new Set(names).size, names.length)
  })
})

describe('comparison', () => {
  it('says when and with which version it was measured', () => {
    assert.equal(measured.note, 'Measured on 2027-01-02 with browser-control-mcp 1.22.0')
    assert.equal(servers[0].version, measured.version)
  })

  it('keeps the date of the features, which the benchmarks do not check', () => {
    assert.equal(checked.note, 'Features checked on 2026-12-20 with browser-control-mcp 1.13.0')
    assert.deepEqual(
      comparisonTables.map(({ id, dated }) => [id, dated.version]),
      [
        ['capabilities', '1.13.0'],
        ['measurements', '1.22.0'],
        ['footprint', '1.22.0'],
      ],
    )
  })

  it('has a cell with content for every server in every row', () => {
    for (const { label, cells } of allRows) {
      assert.deepEqual(Object.keys(cells).sort(), servers.map(({ id }) => id).sort(), label)
      for (const [server, { mark, text }] of Object.entries(cells)) {
        assert.ok(mark || text, `${label}: ${server} is empty`)
      }
    }
  })

  it('has no repeated row or group, so the agent tool can look them up', () => {
    const labels = allRows.map(({ label }) => label)
    assert.equal(new Set(labels).size, labels.length)
    const groups = comparisonTables.flatMap((tab) => tab.groups.map(({ id }) => id))
    assert.equal(new Set(groups).size, groups.length)
    assert.ok(!groups.includes('overview'))
  })

  it('charts rows that have a number for every server', () => {
    for (const { title, row } of charts) {
      for (const { id } of servers) assert.ok(figure(row.cells[id].text) > 0, `${title}: ${id}`)
    }
    assert.equal(figure('18,995 tokens'), 18995)
  })

  it('fails on a row that does not exist, instead of showing a hole', () => {
    assert.throws(() => findRow('Nope'), /No comparison row "Nope"/)
  })
})

describe('install', () => {
  const commands = platforms.flatMap(({ methods }) =>
    methods.flatMap(({ snippets }) => snippets.map(({ code }) => code)),
  )

  it('lists once every method of the systems that have several, with nothing left out', () => {
    for (const { label, methods } of platforms.filter((platform) => platform.methods.length > 1)) {
      for (const { id, title, note, snippets, link } of methods) {
        const [entry, ...repeated] = installMethods.filter((method) => method.id === id)
        assert.equal(repeated.length, 0, id)
        assert.deepEqual([entry.title, entry.snippets, entry.link], [title, snippets, link])
        assert.ok(
          entry.notes.some((n) => n.note === note && n.systems.includes(label)),
          id,
        )
      }
    }
  })

  it('never tells anybody to install the unscoped npm package, which is not ours', () => {
    for (const command of [...commands, ...onePromptInstall.split('\n')]) {
      assert.doesNotMatch(command, /\b(npm (i|install)|npx)\b.*\s(?!@raultov\/)browser-control-mcp/)
    }
  })

  it('gives every platform a command, and every method without one a link', () => {
    for (const { id, methods } of platforms) {
      assert.ok(
        methods.some(({ snippets }) => snippets.length > 0),
        id,
      )
      for (const method of methods) {
        assert.ok(method.snippets.length > 0 || method.link, `${id}: ${method.id}`)
      }
    }
  })
})

describe('clientConfig', () => {
  const parse = {
    opencode: (config) => JSON.parse(config).mcp,
    json: (config) => JSON.parse(config).mcpServers,
  }

  it('writes JSON that parses, with or without arguments', () => {
    assert.deepEqual(parse.opencode(clientConfig('opencode', { debug: true, browser: 'chrome' })), {
      'browser-control-mcp': {
        type: 'local',
        command: ['browser-control-mcp', '--tool-groups', 'debug'],
      },
    })
    assert.deepEqual(parse.json(clientConfig('json', { debug: false, browser: 'chrome' })), {
      'browser-control-mcp': { command: 'browser-control-mcp', args: [] },
    })
  })

  it('names the Firefox server apart, so both can be configured', () => {
    for (const client of clientIds) {
      const config = clientConfig(client, { debug: true, browser: 'firefox' })
      assert.match(config, /browser-control-firefox/)
      assert.match(config, /--browser/)
    }
  })

  it('puts the flags of the server after -- for Claude Code', () => {
    assert.equal(
      clientConfig('claude-code', { debug: true, browser: 'chrome' }),
      'claude mcp add --scope user browser-control-mcp -- browser-control-mcp --tool-groups debug',
    )
    assert.equal(
      clientConfig('claude-code', { debug: false, browser: 'chrome' }),
      'claude mcp add --scope user browser-control-mcp browser-control-mcp',
    )
  })
})

describe('session', () => {
  it('points at lines the editor shows', () => {
    const lines = sessionCode.map(({ line }) => line)
    for (const { id, view } of sessionSteps) {
      for (const line of Object.values(view)) assert.ok(lines.includes(line), `${id}: ${line}`)
    }
  })
})

describe('JSON-LD', () => {
  it('describes the organization and the latest release of the software', () => {
    const [organization, software] = jsonLd()['@graph']
    assert.equal(organization['@type'], 'Organization')
    assert.equal(software['@type'], 'SoftwareApplication')
    assert.equal(software.softwareVersion, releaseFeed.entries[0].version)
    assert.equal(software.author['@id'], organization['@id'])
  })
})
