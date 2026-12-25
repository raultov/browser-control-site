import type { JsonSchema, ToolInput, ToolResult } from '@/toolcore/types'

/**
 * The part of WebMCP (a W3C Community Group draft) this site uses.
 * https://webmachinelearning.github.io/webmcp/
 */
export interface WebMcpTool {
  name: string
  description: string
  inputSchema: JsonSchema
  annotations: { readOnlyHint: boolean; untrustedContentHint?: boolean }
  execute(input?: ToolInput): Promise<ToolResult>
}

declare global {
  interface Document {
    /** Missing in browsers without WebMCP, which is most of them. */
    readonly modelContext?: {
      registerTool(tool: WebMcpTool, options: { signal: AbortSignal }): Promise<void> | void
    }
  }
}
