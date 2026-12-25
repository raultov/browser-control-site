import { compareWithAlternatives } from './definitions/compareWithAlternatives'
import { getClientConfig } from './definitions/getClientConfig'
import { getLatestReleases } from './definitions/getLatestReleases'
import type { ToolDefinition } from './types'

export { OUTPUT_BUDGET } from './result'
export type { ToolDefinition, ToolInput, ToolResult } from './types'

/**
 * The read-only tools of this site. Two transports serve them: WebMCP in the
 * page (src/webmcp/) and MCP over HTTP (functions/mcp.ts). The order is fixed,
 * so that clients can cache the list.
 */
export const portableTools: readonly ToolDefinition[] = [
  getClientConfig,
  getLatestReleases,
  compareWithAlternatives,
]
