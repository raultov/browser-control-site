import { portableTools, type ToolDefinition } from '@/toolcore'
import { getInstallCommand } from './getInstallCommand'
import type { WebMcpTool } from './types'

function toWebMcpTool({
  name,
  description,
  inputSchema,
  behavior,
  execute,
}: ToolDefinition): WebMcpTool {
  return {
    name,
    description,
    inputSchema,
    annotations: {
      readOnlyHint: behavior.readOnly,
      ...(behavior.untrustedContent ? { untrustedContentHint: true } : {}),
    },
    execute: async (input = {}) => execute(input),
  }
}

export const webMcpTools: readonly WebMcpTool[] = [...portableTools, getInstallCommand].map(
  toWebMcpTool,
)

/** Offers the tools to a browser agent until the signal aborts. */
export function registerWebMcpTools(signal: AbortSignal): void {
  for (const tool of webMcpTools) {
    // An async wrapper, because the draft has changed from throwing to rejecting.
    const register = async () => document.modelContext?.registerTool(tool, { signal })
    register().catch((error: unknown) => {
      if (!signal.aborted) console.warn(`[webmcp] Could not register ${tool.name}:`, error)
    })
  }
}
