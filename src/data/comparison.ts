import { site } from './site'
import type { ComparisonGroup, ComparisonRow, ServerId } from './types'

/**
 * README "Comparison with Playwright MCP, chrome-devtools-mcp and Selenium MCP"
 * and "Advantages of a native Rust binary", every row and cell of them.
 *
 * These are dated measurements, kept by hand: the release feed does not touch
 * them. When browser-control-mcp measures them again (bench.py and footprint.py
 * in tests/compare), copy the tables of its README here and change `measured`
 * and the versions of `servers`.
 */
export const measured = {
  date: '2027-01-02',
  version: '1.22.0',
  note: 'Measured on 2027-01-02 with browser-control-mcp 1.22.0',
  setup:
    'The same client ran the same tasks on Chrome 158, headless, on Linux. Every outcome was checked in the page, not taken from the reply. Tokens are estimated as characters divided by 4.',
  source: `${site.repo}#comparison-with-playwright-mcp-chrome-devtools-mcp-and-selenium-mcp`,
} as const

/**
 * `capabilities` has a date of its own: those scripts do not check it. Change
 * it when the README says that its feature table was checked again.
 */
export const checked = {
  date: '2026-12-20',
  version: '1.13.0',
  note: 'Features checked on 2026-12-20 with browser-control-mcp 1.13.0',
} as const

export const servers: readonly { id: ServerId; name: string; version: string }[] = [
  { id: 'browserControl', name: 'browser-control-mcp', version: measured.version },
  { id: 'playwright', name: 'Playwright MCP', version: '0.0.88' },
  { id: 'devtools', name: 'chrome-devtools-mcp', version: '1.17.0' },
  { id: 'selenium', name: 'Selenium MCP', version: '0.1.0' },
]

/**
 * `servers`, with browser-control-mcp at the version a table is about. The
 * other three had the same version on both dates.
 */
export const serversAt = (version: string) =>
  servers.map((server) => (server.id === 'browserControl' ? { ...server, version } : server))

export const capabilities: readonly ComparisonGroup[] = [
  {
    id: 'debugging',
    title: 'Browsers and debugging',
    rows: [
      {
        label: 'JavaScript debugger',
        detail: 'Breakpoints, call frames, stepping, script search',
        headline: true,
        cells: {
          browserControl: {
            mark: 'yes',
            text: 'Chrome and Firefox',
            detail: 'Pause on load: Chrome. `--tool-groups debug`',
          },
          playwright: { mark: 'no' },
          devtools: { mark: 'no', detail: 'Logpoints, which log and never pause' },
          selenium: { mark: 'no' },
        },
      },
      {
        label: 'Firefox',
        headline: true,
        cells: {
          browserControl: { mark: 'yes', text: 'Next to Chrome, same tools' },
          playwright: { mark: 'yes', text: 'One browser per server' },
          devtools: { mark: 'no' },
          selenium: {
            mark: 'yes',
            text: 'One browser per server',
            detail: '`--browser firefox`, or `edge`',
          },
        },
      },
      {
        label: 'Several browsers and instances at once',
        headline: true,
        cells: {
          browserControl: { mark: 'yes' },
          playwright: { mark: 'no' },
          devtools: { mark: 'no' },
          selenium: { mark: 'no' },
        },
      },
      {
        label: 'Virtual WebAuthn authenticator',
        detail: 'Passkeys',
        cells: {
          browserControl: {
            mark: 'yes',
            text: 'Chrome',
            detail: '`virtual_authenticator`, `--tool-groups emulation`',
          },
          playwright: { mark: 'no' },
          devtools: { mark: 'yes', text: 'With `--categoryWebauthn`' },
          selenium: { mark: 'no' },
        },
      },
    ],
  },
  {
    id: 'pages',
    title: 'Reading and acting on pages',
    rows: [
      {
        label: 'Selectors',
        cells: {
          browserControl: {
            text: 'CSS, snapshot refs',
            detail: '`host >>> inner` into shadow roots and iframes',
          },
          playwright: {
            text: 'CSS, Playwright selectors and locators, snapshot refs',
            detail: '`getByRole(...)`',
          },
          devtools: { text: 'Snapshot refs only' },
          selenium: { text: 'Snapshot refs only' },
        },
      },
      {
        label: 'Frames of another origin',
        detail: 'Payment forms, embedded editors',
        cells: {
          browserControl: {
            mark: 'yes',
            text: 'In the snapshot, refs `f2e5` for every input tool',
            detail: "Their console and network in the tab's logs",
          },
          playwright: { mark: 'yes', text: 'Refs `f1e5`' },
          devtools: { mark: 'yes', text: 'Refs `2_4`' },
          selenium: { mark: 'yes', text: 'Refs `f5e1`' },
        },
      },
      {
        label: 'Snapshot of a long page',
        cells: {
          browserControl: {
            text: 'Bounded at 50,000 characters',
            detail: '`find_in_snapshot` searches the rest',
          },
          playwright: { text: 'Unbounded' },
          devtools: { text: 'Unbounded' },
          selenium: {
            text: 'Unbounded',
            detail: 'Controls, headings, alerts, dialogs and frames only unless `all: true`',
          },
        },
      },
      {
        label: 'Waits for the page to react after an action',
        cells: {
          browserControl: { mark: 'yes', text: '~50 ms when nothing reacts' },
          playwright: { mark: 'yes', text: '~500 ms' },
          devtools: { mark: 'yes', text: '~200 ms' },
          selenium: {
            mark: 'no',
            text: 'Answers at once',
            detail: 'A request the click starts is not waited for',
          },
        },
      },
      {
        label: 'Clicking a covered or hidden element',
        cells: {
          browserControl: { text: 'Fails at once, naming the overlay' },
          playwright: { text: 'Fails after a 5 s timeout' },
          devtools: { text: 'Fails after a 5 s timeout, not naming the overlay' },
          selenium: { text: 'Fails after about 1 s, naming the overlay' },
        },
      },
      {
        label: 'Top-level `await` in evaluated code',
        cells: {
          browserControl: {
            mark: 'yes',
            text: "Statements as in a console, the last expression's value returned",
            detail: '`const r = await fetch(u); r.status`',
          },
          playwright: {
            mark: 'no',
            text: 'Takes a function or an expression',
            detail: '`async () => { ... }`',
          },
          devtools: {
            mark: 'no',
            text: 'Takes a function',
            detail: '`format: "script"` runs statements, without `await`',
          },
          selenium: {
            mark: 'no',
            text: 'Takes a function',
            detail: 'Only with `--allow-evaluate`',
          },
        },
      },
      {
        label: 'Generates Playwright test code',
        cells: {
          browserControl: { mark: 'no' },
          playwright: { mark: 'yes' },
          devtools: { mark: 'no' },
          selenium: { mark: 'no' },
        },
      },
    ],
  },
  {
    id: 'network',
    title: 'Network and data',
    rows: [
      {
        label: 'Page behind HTTP authentication',
        detail: '401',
        cells: {
          browserControl: {
            text: 'Fails at once naming its scheme and realm and how to log in',
            detail: 'Credentials in the URL, on Chrome and Firefox',
          },
          playwright: { text: "Fails with Chrome's invalid-credentials network error" },
          devtools: {
            text: "Reports success, with the same error and the console's 401 in the text",
          },
          selenium: { text: 'Reports success, with an empty page' },
        },
      },
      {
        label: 'Mock requests, offline mode',
        cells: {
          browserControl: { mark: 'yes' },
          playwright: { mark: 'yes' },
          devtools: {
            mark: 'yes',
            text: 'With `--categoryNetworkMocks`',
            detail: "A local file (status 200), another URL's response or an abort; offline",
          },
          selenium: { mark: 'no' },
        },
      },
      {
        label: 'WebSocket frames and closes',
        cells: {
          browserControl: {
            mark: 'yes',
            text: 'Per connection',
            detail:
              "The document's, its frames', its workers' and its popups' (a Firefox popup's from when the debugger attaches)",
          },
          playwright: { mark: 'no', text: 'Not listed' },
          devtools: { mark: 'no', text: 'Not listed' },
          selenium: { mark: 'no', text: 'Not listed' },
        },
      },
      {
        label: 'PDF',
        cells: {
          browserControl: { mark: 'yes', text: 'File or inline' },
          playwright: { mark: 'yes', text: 'File (Chromium only)' },
          devtools: { mark: 'no' },
          selenium: { mark: 'yes', text: 'File', detail: '`--caps pdf`' },
        },
      },
      {
        label: 'Cookies and web storage',
        cells: {
          browserControl: { mark: 'yes', text: 'Values hidden unless asked' },
          playwright: { mark: 'yes', text: 'Values shown' },
          devtools: { mark: 'no' },
          selenium: { mark: 'yes', text: 'Values shown', detail: '`--caps storage`' },
        },
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Secrets and footprint',
    rows: [
      {
        label: 'Secrets masked in output',
        detail: '`--secrets`',
        cells: {
          browserControl: {
            mark: 'yes',
            text: 'A whole value, as written and JSON-, HTML- or URL-encoded',
            detail: 'Up to six layers',
          },
          playwright: {
            mark: 'yes',
            text: 'The literal text only',
            detail: 'A value with `"` or `&` shows once the reply is JSON-, HTML- or URL-encoded',
          },
          devtools: { mark: 'no' },
          selenium: { mark: 'no', detail: "Password fields' values are never shown" },
        },
      },
      {
        label: "Credential headers in a request's details",
        detail: '`Authorization`, `Cookie`, `X-Api-Key`...',
        cells: {
          browserControl: {
            text: 'Hidden by default',
            detail: 'Only the standard headers on an allowlist of exact names show their value',
          },
          playwright: {
            text: 'Shown',
            detail: 'Playwright leaves out `Cookie` and `Set-Cookie`',
          },
          devtools: {
            text: 'Shown',
            detail: '`--redactNetworkHeaders` (off by default) hides them the same way',
          },
          selenium: { text: 'No request details', detail: 'Method, URL and status only' },
        },
      },
      {
        label: 'Telemetry',
        headline: true,
        cells: {
          browserControl: { text: 'None' },
          playwright: { text: 'None found' },
          devtools: {
            text: 'Usage statistics on by default',
            detail: 'Traced URLs sent to CrUX; an npm update check',
          },
          selenium: {
            text: "Selenium Manager's usage statistics, daily, on by default",
            detail: '`SE_AVOID_STATS`',
          },
        },
      },
      {
        label: 'Single native binary',
        detail: 'No Node.js',
        headline: true,
        cells: {
          browserControl: { mark: 'yes' },
          playwright: { mark: 'no' },
          devtools: { mark: 'no' },
          selenium: {
            mark: 'no',
            text: 'Node.js, plus the WebDriver driver Selenium Manager downloads',
            detail: '`chromedriver`, `geckodriver` or `msedgedriver`',
          },
        },
      },
    ],
  },
  {
    id: 'performance',
    title: 'Performance and audits',
    rows: [
      {
        label: 'Performance',
        cells: {
          browserControl: {
            text: 'Vitals and insights; network throttling; CPU throttling on Chrome',
            detail:
              'INP, LCP breakdown and discovery, layout shifts, render-blocking, long scripts, DOM size, images, third parties. On Chrome: forced reflows, unused JS/CSS, trace export `.json`/`.gz`, DOM/listener counters after GC. On Firefox: network throttling since 1.16.0',
          },
          playwright: { text: 'Trace file' },
          devtools: { text: 'Trace and insights; CPU and network throttling' },
          selenium: { mark: 'no' },
        },
      },
      {
        label: 'Page audit',
        detail: 'Accessibility, SEO, best practices',
        cells: {
          browserControl: {
            mark: 'yes',
            text: '`audit_page` on Chrome and Firefox; `lighthouse_report`, Lighthouse-style 0-100 scores',
            detail:
              'Failing elements with snapshot refs, no bundle. A cold mobile or desktop load (performance from a trace, with Speed Index, on Chrome) and the points each failing check costs',
          },
          playwright: { mark: 'no' },
          devtools: {
            text: 'Lighthouse, Chrome only',
            detail: 'Scores, failing elements with selectors, reports saved to disk',
          },
          selenium: { mark: 'no' },
        },
      },
      {
        label: 'Heap snapshots, CSS styles, screencast',
        cells: {
          browserControl: {
            text: 'CSS styles and screencast; no heap snapshots',
            detail: '`get_css_styles`, Chrome and Firefox. `record_video`, Chrome',
          },
          playwright: { text: 'Video, tracing' },
          devtools: { mark: 'yes', text: 'Heap analysis with `--memoryDebugging`' },
          selenium: { mark: 'no' },
        },
      },
    ],
  },
]

export const measurements: readonly ComparisonGroup[] = [
  {
    id: 'tokens',
    title: 'Tokens in the context',
    rows: [
      {
        label: 'MCP tools exposed',
        cells: {
          browserControl: {
            text: '31 by default',
            detail: '41 with `--tool-groups debug`, 60 with every group',
          },
          playwright: { text: '25 by default', detail: '72 with every `--caps`' },
          devtools: { text: '38 by default', detail: '68 with every category flag' },
          selenium: {
            text: '24 by default',
            detail:
              '5 of them for Selenium Grid. 47 with `--allow-evaluate` and `--caps pdf,storage,vision`',
          },
        },
      },
      {
        label: 'Tool list, default tools',
        headline: true,
        cells: {
          browserControl: { text: '5,124 tokens', detail: '6,752 with the debugger' },
          playwright: { text: '5,733 tokens' },
          devtools: { text: '9,997 tokens' },
          selenium: { text: '2,082 tokens' },
        },
      },
      {
        label: 'Server instructions',
        detail: 'Claude Code and opencode put them in the system prompt',
        cells: {
          browserControl: { text: '309 tokens', detail: '427 with the debugger' },
          playwright: { text: 'None' },
          devtools: { text: 'None' },
          selenium: { text: '96 tokens' },
        },
      },
      {
        label: 'Tool list, every opt-in tool on',
        cells: {
          browserControl: { text: '11,906 tokens' },
          playwright: { text: '12,867 tokens' },
          devtools: { text: '18,314 tokens' },
          selenium: { text: '3,868 tokens' },
        },
      },
      {
        label: 'Snapshot of Hacker News',
        cells: {
          browserControl: { text: '3,864 tokens' },
          playwright: { text: '10,428 tokens' },
          devtools: { text: '5,769 tokens' },
          selenium: {
            text: '1,468 tokens',
            detail: 'Without the text; 6,326 with it',
          },
        },
      },
      {
        label: 'Snapshot of Wikipedia "Web browser"',
        cells: {
          browserControl: { text: '12,565 tokens', detail: 'Cut, searchable' },
          playwright: { text: '33,174 tokens' },
          devtools: { text: '27,580 tokens' },
          selenium: { text: '3,615 tokens', detail: 'Without the text; 14,672 with it' },
        },
      },
      {
        label: 'Snapshot of MDN `<input>`',
        headline: true,
        cells: {
          browserControl: { text: '12,545 tokens', detail: 'Cut, searchable' },
          playwright: { text: '160,296 tokens' },
          devtools: { text: '76,122 tokens' },
          selenium: {
            text: '18,995 tokens',
            detail:
              'Without the text; 73,437 with it. Its navigation there fails ("Cannot find context"), though the page loads',
          },
        },
      },
      {
        label: 'Log in step by step',
        detail: '8 calls',
        cells: {
          browserControl: { text: '305 tokens, 0.7 s' },
          playwright: { text: '937 tokens, 1.1 s' },
          devtools: { text: '411 tokens, 1.4 s' },
          selenium: { text: '686 tokens, 0.7 s' },
        },
      },
      {
        label: 'Log in with `fill_form`',
        detail: '5 calls',
        cells: {
          browserControl: { text: '328 tokens, 0.5 s' },
          playwright: { text: '447 tokens, 0.6 s' },
          devtools: { text: '355 tokens, 0.8 s' },
          selenium: { text: '429 tokens, 0.6 s' },
        },
      },
      {
        label: 'Navigate, then read the console',
        detail: 'Log, warning, errors',
        cells: {
          browserControl: {
            text: '218 tokens',
            detail: "Keeps the same site's earlier messages, here a favicon 404",
          },
          playwright: { text: '191 tokens' },
          devtools: { text: '160 tokens' },
          selenium: {
            text: '70 tokens',
            detail: 'No locations or stack, the logged object as `Object(1)`',
          },
        },
      },
      {
        label: 'Navigate, then read the network log',
        detail: '3 requests',
        cells: {
          browserControl: {
            text: '193 tokens',
            detail: 'Also lists the documents of the 2 pages before',
          },
          playwright: { text: '116 tokens' },
          devtools: { text: '116 tokens' },
          selenium: {
            text: '81 tokens',
            detail: 'The 2 requests the page fetched stay `pending`',
          },
        },
      },
    ],
  },
  {
    id: 'speed',
    title: 'Speed and outcomes',
    rows: [
      {
        label: 'Click, median',
        cells: {
          browserControl: { text: '66 ms' },
          playwright: { text: '516 ms' },
          devtools: { text: '233 ms' },
          selenium: { text: '25 ms', detail: 'It does not wait for the page to react' },
        },
      },
      {
        label: 'Evaluate JavaScript, median',
        cells: {
          browserControl: { text: '0 ms' },
          playwright: { text: '501 ms' },
          devtools: { text: '202 ms' },
          selenium: { text: '1 ms' },
        },
      },
      {
        label: 'Navigate, median',
        detail: 'Local page',
        cells: {
          browserControl: { text: '46 ms' },
          playwright: { text: '56 ms' },
          devtools: { text: '110 ms' },
          selenium: { text: '59 ms' },
        },
      },
      {
        label: 'Full-page screenshot of a 31,700 px page',
        cells: {
          browserControl: { text: 'Cut at 16,384 px, with a note' },
          playwright: { text: '0.6 MB image in the reply, also saved to a file' },
          devtools: {
            text: 'Saved to a file',
            detail: 'With a warning that content past 16,384 px may repeat or be corrupted',
          },
          selenium: { mark: 'no', text: 'The viewport only' },
        },
      },
      {
        label: 'Navigation to an unknown host',
        cells: {
          browserControl: { text: 'Error' },
          playwright: { text: 'Error' },
          devtools: { text: 'Success with the error in the text' },
          selenium: { text: 'Error' },
        },
      },
    ],
  },
]

export const footprint: readonly ComparisonGroup[] = [
  {
    id: 'footprint',
    title: 'What it takes to run',
    rows: [
      {
        label: 'Needs at run time',
        cells: {
          browserControl: { text: 'Nothing else' },
          playwright: { text: 'Node.js' },
          devtools: { text: 'Node.js' },
          selenium: { text: 'Node.js and `chromedriver` (for Chrome)' },
        },
      },
      {
        label: 'Installed',
        cells: {
          browserControl: {
            text: 'One 37 MB file',
            detail: 'An 8.3 MB download on Linux x64',
          },
          playwright: { text: '20 MB of npm packages, plus Node.js' },
          devtools: { text: '11 MB of npm packages, plus Node.js' },
          selenium: {
            text: '55 MB of npm packages, plus Node.js and a 30 MB `chromedriver`',
          },
        },
      },
      {
        label: 'Start, until it answers MCP `initialize`',
        headline: true,
        cells: {
          browserControl: { text: '4 ms' },
          playwright: { text: '180 ms', detail: '423 ms with `npx`' },
          devtools: { text: '127 ms', detail: '362 ms with `npx`' },
          selenium: { text: '126 ms' },
        },
      },
      {
        label: 'Memory of the server, idle',
        detail: 'Browser left out',
        headline: true,
        cells: {
          browserControl: { text: '15 MB' },
          playwright: { text: '118 MB' },
          devtools: { text: '86 MB' },
          selenium: { text: '87 MB' },
        },
      },
      {
        label: 'Memory of the server after 4 navigations',
        cells: {
          browserControl: { text: '26 MB' },
          playwright: { text: '125 MB' },
          devtools: { text: '156 MB' },
          selenium: { text: '94 MB' },
        },
      },
      {
        label: 'Extra process',
        cells: {
          browserControl: { text: 'None' },
          playwright: { text: 'npm under `npx`, 105 MB' },
          devtools: { text: 'npm under `npx`, 104 MB' },
          selenium: { text: '`chromedriver`, 20 MB' },
        },
      },
    ],
  },
]

export const comparisonTables = [
  {
    id: 'capabilities',
    label: 'Features',
    covers: 'debugging, pages, network, privacy and audits',
    groups: capabilities,
    dated: checked,
  },
  {
    id: 'measurements',
    label: 'Performance',
    covers: 'tokens, speed and outcomes',
    groups: measurements,
    dated: measured,
  },
  {
    id: 'footprint',
    label: 'Footprint',
    covers: 'size, start and memory',
    groups: footprint,
    dated: measured,
  },
] as const

export const allRows: readonly ComparisonRow[] = [
  ...capabilities,
  ...measurements,
  ...footprint,
].flatMap((group) => group.rows)

/** A row by its label, for the places that quote a single figure. */
export function findRow(label: string): ComparisonRow {
  const row = allRows.find((candidate) => candidate.label === label)
  if (!row) throw new Error(`No comparison row "${label}"`)
  return row
}

/** The rows worth a chart. Lower is better in all of them. */
export const charts = [
  {
    title: 'Tool list',
    note: 'Context the default tools take, on every turn.',
    row: findRow('Tool list, default tools'),
  },
  {
    title: 'Snapshot of a long page',
    note: "MDN's page of `<input>`. browser-control-mcp cuts it at 50,000 characters; Selenium MCP leaves the text out.",
    row: findRow('Snapshot of MDN `<input>`'),
  },
  {
    title: 'Start',
    note: 'Until the server answers MCP `initialize`.',
    row: findRow('Start, until it answers MCP `initialize`'),
  },
  {
    title: 'Memory',
    note: 'The server alone, idle, without the browser.',
    row: findRow('Memory of the server, idle'),
  },
] as const

/** "18,995 tokens" -> 18995 */
export const figure = (text: string) => Number.parseFloat(text.replaceAll(',', ''))
