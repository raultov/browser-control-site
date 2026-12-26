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
 * Chrome Origin Trial token for WebMCP, for https://browsercontrol.dev. Expires
 * on 2027-05-25: renew it at https://developer.chrome.com/origintrials/. The
 * build adds the <meta http-equiv="origin-trial"> tag only when this is set.
 * The token is public: every visitor receives it.
 */
export const webMcpOriginTrialToken: string =
  'AstN7LwhdAr7no+wqT32ZMf3xDriGzBvSmqWb0/7OVdVFqCBYmO71zFSkTtAnnaXPZPjfzoDGrmdLc0mdiWFvAAAAABleyJvcmlnaW4iOiJodHRwczovL2Jyb3dzZXJjb250cm9sLmRldjo0NDMiLCJmZWF0dXJlIjoiV2ViTUNQIiwiZXhwaXJ5IjoxODExMjAzMjAwLCJpc1N1YmRvbWFpbiI6dHJ1ZX0='
