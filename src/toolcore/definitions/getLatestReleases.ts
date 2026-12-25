import { releaseFeed } from '../../data/releases'
import { site } from '../../data/site'
import { readInteger } from '../input'
import { defineTool, jsonList } from '../result'

const MAX_RELEASES = 4
const SUMMARY_MAX = 140

/** Cut at a word. */
function shorten(text: string): string {
  if (text.length <= SUMMARY_MAX) return text
  const cut = text.slice(0, SUMMARY_MAX)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.]+$/, '')}…`
}

export const getLatestReleases = defineTool({
  name: 'get-latest-releases',
  description:
    'Returns the latest releases of browser-control-mcp, newest first: version, date and what changed.',
  inputSchema: {
    type: 'object',
    properties: {
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: MAX_RELEASES,
        description: `How many releases, 1 to ${MAX_RELEASES}. Default: 3.`,
      },
    },
  },
  behavior: { readOnly: true, untrustedContent: true },
  execute(input) {
    const limit = readInteger(input, 'limit', { min: 1, max: MAX_RELEASES, fallback: 3 })
    return jsonList(releaseFeed.entries.slice(0, limit), (releases) => ({
      changelog: site.changelog,
      releases: releases.map(({ version, date, title, summary }) => ({
        version,
        date,
        title,
        summary: shorten(summary),
      })),
    }))
  },
})
