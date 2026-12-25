import {
  allRows,
  capabilities,
  footprint,
  measured,
  measurements,
  servers,
} from '../../data/comparison'
import type { ComparisonCell, ComparisonRow } from '../../data/types'
import { site } from '../../data/site'
import { readEnum } from '../input'
import { defineTool, json, OUTPUT_BUDGET } from '../result'
import type { ToolResult } from '../types'

const groups = [...capabilities, ...measurements, ...footprint]
const topics = ['overview', ...groups.map((group) => group.id)]

function describe({ mark, text, detail }: ComparisonCell, withDetail: boolean): string {
  const main = [mark, text].filter(Boolean).join(': ')
  return withDetail && detail ? `${main} (${detail})` : main
}

/** Without it, the token counts of the snapshots would not be comparable. */
const FINE_PRINT =
  "Long snapshots are cut by browser-control-mcp; Selenium MCP's have no text. More at source."

function table(topic: string, rows: readonly ComparisonRow[], withDetail: boolean): ToolResult {
  return json({
    topic,
    measured: measured.date,
    columns: servers.map(({ name, version }) => `${name} ${version}`),
    rows: Object.fromEntries(
      rows.map((row) => [row.label, servers.map(({ id }) => describe(row.cells[id], withDetail))]),
    ),
    ...(withDetail ? {} : { note: FINE_PRINT }),
    source: `${site.url}/#comparison`,
  })
}

export const compareWithAlternatives = defineTool({
  name: 'compare-with-alternatives',
  description: `Compares browser-control-mcp with Playwright MCP, chrome-devtools-mcp and Selenium MCP on one topic. Also covers what the others do better. Figures measured on ${measured.date} with version ${measured.version}.`,
  inputSchema: {
    type: 'object',
    properties: {
      topic: {
        type: 'string',
        enum: topics,
        description: 'Default: overview, the rows that differ most.',
      },
    },
  },
  behavior: { readOnly: true },
  execute(input) {
    const topic = readEnum(input, 'topic', topics, 'overview')
    const rows =
      groups.find((group) => group.id === topic)?.rows ?? allRows.filter((row) => row.headline)
    // The fine print is on the page; it goes along when it fits.
    const full = table(topic, rows, true)
    return full.content[0].text.length <= OUTPUT_BUDGET ? full : table(topic, rows, false)
  },
})
