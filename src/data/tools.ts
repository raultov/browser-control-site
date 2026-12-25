/**
 * The server's tools: README "Tool groups" and "Feature matrix". The counts
 * (31 listed by default, 60 with every group) were checked against
 * `tools/list` of browser-control-mcp 1.19.2; test/data.test.mjs keeps them.
 */

export interface ToolSet {
  title: string
  tools: readonly string[]
}

export interface ToolGroup {
  id: string
  title: string
  tools: readonly string[]
  why: string
}

export const defaultTools: readonly ToolSet[] = [
  {
    title: 'Browsers and tabs',
    tools: [
      'open_instance',
      'close_instance',
      'list_instances',
      'restart_browser',
      'stop_browser',
      'open_tab',
      'close_tab',
      'list_tabs',
      'switch_tab',
      'list_downloads',
    ],
  },
  {
    title: 'Navigate and wait',
    tools: ['navigate', 'reload', 'scroll', 'wait_for', 'handle_dialog', 'resume'],
  },
  {
    title: 'Read the page',
    tools: ['snapshot', 'find_in_snapshot', 'inspect_dom', 'get_css_styles', 'capture_screenshot'],
  },
  {
    title: 'Act on it',
    tools: [
      'click_element',
      'fill_input',
      'fill_form',
      'press_key',
      'hover',
      'drag',
      'evaluate_js',
    ],
  },
  {
    title: 'See what happened',
    tools: ['get_console_logs', 'get_network_logs', 'get_issues'],
  },
]

export const toolGroups: readonly ToolGroup[] = [
  {
    id: 'debug',
    title: 'JavaScript debugger',
    tools: [
      'set_breakpoint',
      'remove_breakpoint',
      'step_over',
      'step_into',
      'step_out',
      'call_stack',
      'evaluate_on_call_frame',
      'pause_on_exceptions',
      'search_scripts',
      'pause_on_load',
    ],
    why: 'Only a debugging session needs them.',
  },
  {
    id: 'storage',
    title: 'Cookies and web storage',
    tools: ['cookies', 'web_storage'],
    why: 'They read and change session tokens.',
  },
  {
    id: 'files',
    title: 'Files',
    tools: ['upload_file', 'save_pdf', 'record_video'],
    why: 'They read and write files of your machine.',
  },
  {
    id: 'raw',
    title: 'Raw protocol',
    tools: ['send_cdp_command', 'send_bidi_command', 'send_rdp_request', 'get_custom_events'],
    why: 'They do anything the protocol allows.',
  },
  {
    id: 'perf',
    title: 'Performance and audits',
    tools: [
      'get_performance_metrics',
      'profile_page_performance',
      'audit_page',
      'lighthouse_report',
    ],
    why: 'Only an audit needs them.',
  },
  {
    id: 'emulation',
    title: 'Emulation',
    tools: ['emulate', 'virtual_authenticator'],
    why: 'Only a test of other devices, settings or passkeys needs them.',
  },
  {
    id: 'network',
    title: 'Network mocks',
    tools: ['mock_route', 'list_routes', 'remove_route', 'set_offline'],
    why: 'They change what the page receives.',
  },
]

const count = (sets: readonly { tools: readonly string[] }[]) =>
  sets.reduce((sum, set) => sum + set.tools.length, 0)

export const defaultToolCount = count(defaultTools)
export const optInToolCount = count(toolGroups)

export const browsers = [
  {
    name: 'Chrome and Chromium',
    protocol: 'Chrome DevTools Protocol',
    validated: 'Google Chrome 158 on Linux',
    only: 'Only here: `pause_on_load`, `record_video`, `virtual_authenticator`, cookie import and the WebMCP tools.',
  },
  {
    name: 'Firefox',
    protocol: 'WebDriver BiDi, plus the Firefox Remote Debugging Protocol for the debugger',
    validated: 'Firefox 162 on Linux',
    only: 'Partial here: breakpoints by URL only, performance metrics from the Web Performance APIs, some of `emulate`.',
  },
] as const

export const platformsNote =
  'macOS and Windows builds are compiled and unit-tested in CI. The end-to-end runs with real browsers are on Linux.'
