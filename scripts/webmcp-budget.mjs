#!/usr/bin/env node
/**
 * Keeps what this site tells agents short, and unchanged unless meant to.
 * Runs before every build; exits with 1 on any failure.
 *
 *  1. Names, descriptions and schemas of the WebMCP tools, within the limits
 *     Chrome recommends.
 *  2. The output of every tool, for every combination of its arguments, within
 *     OUTPUT_BUDGET.
 *  3. POST /mcp gives the same outputs, and its tools/list is short.
 *  4. Outputs equal to webmcp-golden.json. `--update` rewrites that file: do it
 *     after a wanted change, and review the diff.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { loadTs, ROOT } from './load-ts.mjs'

const NAME_MAX = 30
const DESCRIPTION_MAX = 500
const PARAMETER_DESCRIPTION_MAX = 150
const MCP_LIST_MAX = 2000
const GOLDEN_FILE = join(ROOT, 'scripts', 'webmcp-golden.json')

/**
 * Its output follows the release feed, which a robot updates: a golden copy
 * would go stale, and it may drop its last release to stay within the budget.
 */
const FOLLOWS_FEED = 'get-latest-releases'

const failures = []
function check(ok, message) {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${message}`)
  if (!ok) failures.push(message)
}

/** Every value of one parameter; `undefined` leaves an optional one out. */
function valuesOf(schema, isRequired) {
  const values =
    schema.enum ??
    (schema.type === 'boolean'
      ? [true, false]
      : Array.from({ length: schema.maximum - schema.minimum + 1 }, (_, i) => schema.minimum + i))
  return isRequired ? values : [undefined, ...values]
}

function inputsOf({ properties = {}, required = [] }) {
  let inputs = [{}]
  for (const [name, schema] of Object.entries(properties)) {
    inputs = valuesOf(schema, required.includes(name)).flatMap((value) =>
      inputs.map((input) => (value === undefined ? input : { ...input, [name]: value })),
    )
  }
  return inputs
}

const outputOf = (result) => result.content.map((part) => part.text).join('\n')

// The only thing the tools use of the page, to scroll it.
globalThis.document = { getElementById: () => null }

const { webMcpTools } = await loadTs('src/webmcp/register.ts')
const { portableTools, OUTPUT_BUDGET } = await loadTs('src/toolcore/index.ts')
const { onRequest } = await loadTs('functions/mcp.ts')

async function callMcp(method, params = {}) {
  const request = new Request('https://browsercontrol.dev/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  const { result } = await (await onRequest({ request })).json()
  return result
}

console.log('\nTool definitions')
check(
  new Set(webMcpTools.map((tool) => tool.name)).size === webMcpTools.length,
  `${webMcpTools.length} tools, no repeated name`,
)
for (const { name, description, inputSchema } of webMcpTools) {
  const parameters = Object.values(inputSchema.properties ?? {})
  const longest = Math.max(0, ...parameters.map((parameter) => parameter.description.length))
  check(
    name.length <= NAME_MAX &&
      description.length <= DESCRIPTION_MAX &&
      longest <= PARAMETER_DESCRIPTION_MAX,
    `${name}: name ${name.length}/${NAME_MAX}, description ${description.length}/${DESCRIPTION_MAX}, longest parameter ${longest}/${PARAMETER_DESCRIPTION_MAX}`,
  )
}

console.log('\nTool outputs')
const golden = {}
for (const tool of webMcpTools) {
  const outputs = new Map()
  for (const input of inputsOf(tool.inputSchema)) {
    outputs.set(JSON.stringify(input), outputOf(await tool.execute(input)))
  }
  const [worst, output] = [...outputs].sort(([, a], [, b]) => b.length - a.length)[0]
  check(
    output.length <= OUTPUT_BUDGET,
    `${tool.name}: at most ${output.length}/${OUTPUT_BUDGET} characters in ${outputs.size} inputs, for ${worst}`,
  )
  if (tool.name !== FOLLOWS_FEED) golden[tool.name] = Object.fromEntries(outputs)
}

console.log('\nPOST /mcp')
const { tools: listed } = await callMcp('tools/list')
const listSize = JSON.stringify(listed).length
check(listed.length === portableTools.length, `tools/list has the ${portableTools.length} tools`)
check(listSize <= MCP_LIST_MAX, `tools/list takes ${listSize}/${MCP_LIST_MAX} characters`)
for (const tool of portableTools) {
  let same = true
  for (const input of inputsOf(tool.inputSchema)) {
    const result = await callMcp('tools/call', { name: tool.name, arguments: input })
    same &&= outputOf(result) === outputOf(tool.execute(input))
  }
  check(same, `${tool.name}: same outputs as in the page`)
}

console.log('\nGolden file')
if (process.argv.includes('--update')) {
  await writeFile(GOLDEN_FILE, `${JSON.stringify(golden, null, 2)}\n`)
  console.log(`  Wrote ${GOLDEN_FILE}`)
} else {
  const expected = JSON.parse(await readFile(GOLDEN_FILE, 'utf-8'))
  for (const [name, outputs] of Object.entries(golden)) {
    const keys = new Set([...Object.keys(outputs), ...Object.keys(expected[name] ?? {})])
    const changed = [...keys].filter((key) => outputs[key] !== expected[name]?.[key])
    check(
      changed.length === 0,
      changed.length === 0
        ? `${name}: ${keys.size} outputs unchanged`
        : `${name}: changed for ${changed.join(' ')}. If you meant it, run with --update`,
    )
  }
}

if (failures.length > 0) {
  console.error(`\n[webmcp-budget] ${failures.length} failure(s)`)
  process.exitCode = 1
} else {
  console.log('\n[webmcp-budget] All checks passed')
}
