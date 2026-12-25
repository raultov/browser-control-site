#!/usr/bin/env node
/**
 * Lighthouse on mobile and desktop, with the scores this site must keep. Also
 * fails on a console error or an issue Chrome reports, such as a CSP violation.
 *
 *   pnpm audit:lighthouse          audits the local build
 *   pnpm audit:lighthouse <url>    audits that URL
 */
import { lighthouse, withTarget } from './lighthouse.mjs'

const MINIMUM = { performance: 95, accessibility: 98, 'best-practices': 98, seo: 98 }
const CLEAN_AUDITS = ['errors-in-console', 'inspector-issues']
const METRICS = [
  'first-contentful-paint',
  'largest-contentful-paint',
  'total-blocking-time',
  'cumulative-layout-shift',
  'speed-index',
]

let failed = false

await withTarget(process.argv[2], async (url) => {
  for (const device of ['mobile', 'desktop']) {
    const { audits, categories } = await lighthouse(url, {
      name: device,
      categories: Object.keys(MINIMUM),
      preset: device === 'desktop' ? 'desktop' : undefined,
    })
    console.log(`\n${device}: ${url}`)
    for (const [id, minimum] of Object.entries(MINIMUM)) {
      const score = Math.round(categories[id].score * 100)
      const passed = score >= minimum
      failed ||= !passed
      console.log(`  ${passed ? 'ok  ' : 'FAIL'} ${id}: ${score} (at least ${minimum})`)
      for (const { id: audit, weight } of categories[id].auditRefs) {
        const { score: points, scoreDisplayMode, title } = audits[audit]
        if (weight > 0 && scoreDisplayMode === 'binary' && points < 1) {
          console.log(`         ${audit}: ${title}`)
        }
      }
    }
    for (const id of CLEAN_AUDITS) {
      const items = audits[id].details?.items ?? []
      failed ||= items.length > 0
      console.log(`  ${items.length === 0 ? 'ok  ' : 'FAIL'} ${id}: ${items.length}`)
      for (const item of items) console.log(`         ${JSON.stringify(item).slice(0, 300)}`)
    }
    console.log(
      `       ${METRICS.map((id) => `${id} ${audits[id].displayValue?.replace('\u00a0', ' ')}`).join(', ')}`,
    )
  }
})

if (failed) {
  console.error('\n[audit-lighthouse] Below the minimum. Reports: .lighthouse/')
  process.exitCode = 1
} else {
  console.log('\n[audit-lighthouse] All scores at or over the minimum')
}
