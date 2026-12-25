import { browserIds, clientConfig, clientIds, clients } from '../../data/clients'
import { readBoolean, readEnum } from '../input'
import { defineTool, text } from '../result'

export const getClientConfig = defineTool({
  name: 'get-client-config',
  description:
    'Returns what adds an installed browser-control-mcp to an AI client: a command for Claude Code, or the JSON or TOML to merge into the settings of opencode, Codex CLI or another MCP client.',
  inputSchema: {
    type: 'object',
    properties: {
      client: {
        type: 'string',
        enum: clientIds,
        description: 'The AI client. json fits any client that is not listed.',
      },
      debug: {
        type: 'boolean',
        description: 'Also list the JavaScript debugger tools. Default: true.',
      },
      browser: {
        type: 'string',
        enum: browserIds,
        description: 'The browser the server opens first. Default: chrome.',
      },
    },
    required: ['client'],
  },
  behavior: { readOnly: true },
  execute(input) {
    const client = readEnum(input, 'client', clientIds)
    const config = clientConfig(client, {
      debug: readBoolean(input, 'debug', true),
      browser: readEnum(input, 'browser', browserIds, 'chrome'),
    })
    const target = clients.find(({ id }) => id === client)?.target
    return text(`${target}, then restart the client:\n\n${config}`)
  },
})
