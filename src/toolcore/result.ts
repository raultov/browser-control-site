import type { ToolDefinition, ToolResult } from './types'

/**
 * Longest tool output, in characters. Chrome recommends at most 1,500 for
 * WebMCP; the margin leaves room for data that grows, such as the releases.
 */
export const OUTPUT_BUDGET = 1350

export const text = (value: string): ToolResult => ({ content: [{ type: 'text', text: value }] })

/** Compact on purpose: indentation costs tokens and tells a model nothing. */
export const json = (value: unknown): ToolResult => text(JSON.stringify(value))

/** A list that drops its last items, and says so, rather than break the budget. */
export function jsonList<T>(
  items: readonly T[],
  build: (items: readonly T[]) => object,
): ToolResult {
  for (let count = items.length; count > 0; count -= 1) {
    const cut = count < items.length ? { truncated: true } : {}
    const result = json({ ...build(items.slice(0, count)), ...cut })
    if (result.content[0].text.length <= OUTPUT_BUDGET) return result
  }
  return json({ ...build([]), truncated: true })
}

/** Thrown for arguments a tool cannot use; the message goes to the model. */
export class InputError extends Error {}

/** Turns an InputError into a tool error, which the model can read and fix. */
export function defineTool(tool: ToolDefinition): ToolDefinition {
  return {
    ...tool,
    execute(input) {
      try {
        return tool.execute(input)
      } catch (error) {
        if (!(error instanceof InputError)) throw error
        return { ...text(error.message), isError: true }
      }
    },
  }
}
