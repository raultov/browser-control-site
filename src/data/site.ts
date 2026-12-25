const repo = 'https://github.com/raultov/browser-control-mcp'

export const site = {
  name: 'Browser Control',
  product: 'browser-control-mcp',
  url: 'https://browsercontrol.dev',
  title: 'Browser Control MCP: control and debug Chrome and Firefox',
  tagline: 'Let your AI agent control and debug real browsers.',
  description:
    'MCP server that lets your AI agent control and debug real Chrome and Firefox: breakpoints, call frames, input, console and network. One native binary.',
  repo,
  readme: `${repo}#readme`,
  issues: `${repo}/issues`,
  releases: `${repo}/releases`,
  changelog: `${repo}/blob/master/CHANGELOG.md`,
  siteRepo: 'https://github.com/raultov/browser-control-site',
  discord: 'https://discord.gg/JDfcmD73A',
  glama: 'https://glama.ai/mcp/servers/raultov/browser-control-mcp',
  npm: 'https://www.npmjs.com/package/@raultov/browser-control-mcp',
  crate: 'https://crates.io/crates/browser-control-mcp',
} as const

/**
 * Chrome Origin Trial token for WebMCP. PENDING: request it for
 * https://browsercontrol.dev at https://developer.chrome.com/origintrials/ and
 * paste it here. The build adds the <meta http-equiv="origin-trial"> tag only
 * when this is set. The token is public: every visitor receives it.
 */
export const webMcpOriginTrialToken: string = ''
