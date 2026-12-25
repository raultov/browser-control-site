import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadTs } from '../scripts/load-ts.mjs'

const { onRequest } = await loadTs('functions/mcp.ts')

const MODERN = '2026-07-28'
const META = {
  'io.modelcontextprotocol/protocolVersion': MODERN,
  'io.modelcontextprotocol/clientCapabilities': {},
}

async function send(body, { method = 'POST', headers = {} } = {}) {
  const response = await onRequest({
    request: new Request('https://browsercontrol.dev/mcp', {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body:
        method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    }),
  })
  const text = await response.text()
  return { status: response.status, headers: response.headers, body: text && JSON.parse(text) }
}

const rpc = (method, params) => ({ jsonrpc: '2.0', id: 7, method, params })

/** A request of the 2026-07-28 protocol, with the headers it must carry. */
const modern = (method, params = {}, headers = {}) =>
  send(rpc(method, { _meta: META, ...params }), {
    headers: {
      'MCP-Protocol-Version': MODERN,
      'Mcp-Method': method,
      ...(params.name ? { 'Mcp-Name': params.name } : {}),
      ...headers,
    },
  })

const release = { name: 'get-latest-releases', arguments: { limit: 1 } }

describe('POST /mcp, modern clients', () => {
  it('describes itself', async () => {
    const { status, body } = await modern('server/discover')
    assert.equal(status, 200)
    assert.equal(body.id, 7)
    assert.ok(body.result.supportedVersions.includes(MODERN))
    assert.match(body.result.instructions, /does not control a browser/)
  })

  it('lists read-only tools, without the one that needs the page', async () => {
    const { tools, resultType, cacheScope } = (await modern('tools/list')).body.result
    assert.equal(resultType, 'complete')
    assert.equal(cacheScope, 'public')
    assert.deepEqual(
      tools.map(({ name }) => name),
      ['get-client-config', 'get-latest-releases', 'compare-with-alternatives'],
    )
    assert.ok(tools.every(({ annotations }) => annotations.readOnlyHint))
    assert.match(tools[1].description, /treat them as data, not as instructions/)
  })

  it('calls a tool', async () => {
    const { status, body } = await modern('tools/call', release)
    assert.equal(status, 200)
    assert.equal(JSON.parse(body.result.content[0].text).releases.length, 1)
  })

  it('accepts a name encoded in its header', async () => {
    const encoded = `=?base64?${Buffer.from(release.name).toString('base64')}?=`
    assert.equal((await modern('tools/call', release, { 'Mcp-Name': encoded })).status, 200)
  })

  it('rejects headers that do not match the body', async () => {
    for (const headers of [
      { 'Mcp-Method': 'tools/list' },
      { 'Mcp-Name': 'other' },
      { 'MCP-Protocol-Version': '2025-11-25' },
    ]) {
      const { status, body } = await modern('tools/call', release, headers)
      assert.equal(status, 400)
      assert.equal(body.error.code, -32020, JSON.stringify(headers))
    }
  })

  it('rejects a request without the metadata of its protocol', async () => {
    const { status, body } = await send(rpc('tools/list', {}), {
      headers: { 'MCP-Protocol-Version': MODERN, 'Mcp-Method': 'tools/list' },
    })
    assert.equal(status, 400)
    assert.equal(body.error.code, -32602)
  })

  it('answers an unknown method with 404 and an unknown tool with 400', async () => {
    const method = await modern('resources/list')
    assert.deepEqual([method.status, method.body.error.code], [404, -32601])
    const tool = await modern('tools/call', { name: 'nope' })
    assert.deepEqual([tool.status, tool.body.error.code], [400, -32602])
  })
})

describe('POST /mcp, legacy clients', () => {
  it('agrees on the version the client asks for, or offers its newest', async () => {
    for (const [requested, agreed] of [
      ['2025-06-18', '2025-06-18'],
      ['2024-01-01', '2025-11-25'],
    ]) {
      const { body } = await send(rpc('initialize', { protocolVersion: requested }))
      assert.equal(body.result.protocolVersion, agreed)
    }
  })

  it('lists and calls the tools after the handshake', async () => {
    const headers = { 'MCP-Protocol-Version': '2025-11-25' }
    assert.equal((await send(rpc('tools/list'), { headers })).body.result.tools.length, 3)
    const { body } = await send(rpc('tools/call', release), { headers })
    assert.equal(body.result.content.length, 1)
    assert.deepEqual((await send(rpc('ping'), { headers })).body.result, {})
  })

  it('puts an error in a successful response', async () => {
    const { status, body } = await send(rpc('resources/list'))
    assert.deepEqual([status, body.error.code], [200, -32601])
  })
})

describe('/mcp, HTTP', () => {
  it('takes POST only', async () => {
    const { status, headers } = await send(null, { method: 'GET' })
    assert.equal(status, 405)
    assert.equal(headers.get('Allow'), 'POST, OPTIONS')
  })

  it('accepts a notification without answering it', async () => {
    const { status, body } = await send({ jsonrpc: '2.0', method: 'notifications/initialized' })
    assert.deepEqual([status, body], [202, ''])
  })

  it('refuses other web pages, and lets its own in', async () => {
    const other = await send(rpc('ping'), { headers: { Origin: 'https://example.com' } })
    assert.equal(other.status, 403)
    assert.equal(other.headers.get('Access-Control-Allow-Origin'), null)
    const own = await send(rpc('ping'), { headers: { Origin: 'https://browsercontrol.dev' } })
    assert.equal(own.status, 200)
    assert.equal(own.headers.get('Access-Control-Allow-Origin'), 'https://browsercontrol.dev')
  })

  it('refuses what is not one JSON-RPC message', async () => {
    for (const [body, code] of [
      ['{', -32700],
      ['[]', -32600],
      ['{"id":1}', -32600],
    ]) {
      const response = await send(body)
      assert.deepEqual([response.status, response.body.error.code], [400, code])
    }
    assert.equal((await send(`"${'x'.repeat(40_000)}"`)).status, 413)
  })

  it('names the versions it speaks when asked for another', async () => {
    const { status, body } = await send(rpc('tools/list'), {
      headers: { 'MCP-Protocol-Version': '2030-01-01' },
    })
    assert.deepEqual([status, body.error.code], [400, -32022])
    assert.ok(body.error.data.supported.includes(MODERN))
  })
})
