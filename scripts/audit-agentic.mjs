#!/usr/bin/env node
/**
 * Lighthouse's "Agentic Browsing" audits: accessibility tree, WebMCP tools and
 * schemas, layout shift, llms.txt. Fails unless every one that applies passes
 * and Chrome sees all the WebMCP tools of the page.
 *
 *   pnpm audit:agentic          audits the local build
 *   pnpm audit:agentic <url>    audits that URL
 */
import { lighthouse, withTarget } from './lighthouse.mjs'
import { loadTs } from './load-ts.mjs'

const { webMcpTools } = await loadTs('src/webmcp/register.ts')
const expected = webMcpTools.map((tool) => tool.name).sort()

const result = await withTarget(process.argv[2], (url) =>
  lighthouse(url, {
    name: 'agentic',
    categories: ['agentic-browsing'],
    // The Origin Trial token works only on the live site, not on a local build.
    chromeFlags: ['--enable-features=WebMCP,WebMCPTesting,DevToolsWebMCPSupport'],
  }),
)

const failures = []
for (const { id } of result.categories['agentic-browsing'].auditRefs) {
  const { score, scoreDisplayMode, title, displayValue = '' } = result.audits[id]
  const passed = score === 1 || scoreDisplayMode === 'notApplicable'
  const mark = passed ? (scoreDisplayMode === 'notApplicable' ? 'n/a ' : 'ok  ') : 'FAIL'
  console.log(`  ${mark} ${id}: ${title} ${displayValue}`)
  if (!passed) failures.push(id)
}

const found = (result.audits['webmcp-registered-tools'].details?.items ?? [])
  .flatMap((section) => section.value?.items ?? [])
  .map((item) => item.tool)
  .sort()
if (found.join() === expected.join()) {
  console.log(`  ok   WebMCP tools in Chrome: ${found.join(', ')}`)
} else {
  console.log(`  FAIL WebMCP tools in Chrome: ${found.join(', ') || 'none'}`)
  console.log(`       expected: ${expected.join(', ')}`)
  failures.push('webmcp-tools')
}

if (failures.length > 0) {
  console.error(`[audit-agentic] ${result.finalDisplayedUrl}: failed ${failures.join(', ')}`)
  process.exitCode = 1
} else {
  console.log(`[audit-agentic] ${result.finalDisplayedUrl}: all passed`)
}
