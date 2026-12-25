/**
 * MCP client configuration. One function builds every variant, so the page and
 * the `get-client-config` tool can never disagree.
 */

export const clientIds = ['claude-code', 'opencode', 'codex', 'json'] as const
export type ClientId = (typeof clientIds)[number]

export const browserIds = ['chrome', 'firefox'] as const
export type BrowserId = (typeof browserIds)[number]

export interface ClientOptions {
  /** List the JavaScript debugger tools (`--tool-groups debug`). */
  debug: boolean
  browser: BrowserId
}

export interface Client {
  id: ClientId
  label: string
  /** Where the snippet goes. */
  target: string
}

export const clients: readonly Client[] = [
  { id: 'claude-code', label: 'Claude Code', target: 'Run it in a terminal' },
  { id: 'opencode', label: 'opencode', target: 'Merge into ~/.config/opencode/opencode.json' },
  { id: 'codex', label: 'Codex CLI', target: 'Append to ~/.codex/config.toml' },
  { id: 'json', label: 'Other clients', target: 'Add to the MCP settings of your client' },
]

const COMMAND = 'browser-control-mcp'

function serverArgs({ debug, browser }: ClientOptions): string[] {
  return [
    ...(browser === 'firefox' ? ['--browser', 'firefox'] : []),
    ...(debug ? ['--tool-groups', 'debug'] : []),
  ]
}

const list = (items: readonly string[]) => items.map((item) => JSON.stringify(item)).join(', ')

export function clientConfig(client: ClientId, options: ClientOptions): string {
  const args = serverArgs(options)
  const name = options.browser === 'firefox' ? 'browser-control-firefox' : COMMAND
  switch (client) {
    case 'claude-code':
      return args.length > 0
        ? `claude mcp add --scope user ${name} -- ${COMMAND} ${args.join(' ')}`
        : `claude mcp add --scope user ${name} ${COMMAND}`
    case 'opencode':
      return `{
  "mcp": {
    "${name}": {
      "type": "local",
      "command": [${list([COMMAND, ...args])}]
    }
  }
}`
    case 'codex':
      return `[mcp_servers.${name}]
command = "${COMMAND}"${args.length > 0 ? `\nargs = [${list(args)}]` : ''}`
    case 'json':
      return `{
  "mcpServers": {
    "${name}": {
      "command": "${COMMAND}",
      "args": [${list(args)}]
    }
  }
}`
  }
}
