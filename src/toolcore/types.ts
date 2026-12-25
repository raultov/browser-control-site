/** The subset of JSON Schema the tools use. */
export interface JsonSchema {
  type: 'object' | 'string' | 'integer' | 'boolean'
  description?: string
  properties?: Readonly<Record<string, JsonSchema>>
  required?: readonly string[]
  enum?: readonly string[]
  minimum?: number
  maximum?: number
}

export type ToolInput = Readonly<Record<string, unknown>>

export interface ToolResult {
  content: { type: 'text'; text: string }[]
  isError?: boolean
}

/**
 * What a tool does, for any transport. WebMCP has annotations for both. MCP
 * has none for untrusted content, so there the description says it.
 */
export interface ToolBehavior {
  readOnly: boolean
  /** The output was not written by this site. */
  untrustedContent?: boolean
}

export interface ToolDefinition {
  name: string
  description: string
  inputSchema: JsonSchema
  behavior: ToolBehavior
  execute(input: ToolInput): ToolResult
}
