import { site } from './site'
import type { InstallMethod, Platform } from './types'

const latest = `${site.repo}/releases/latest/download/browser-control-mcp-installer`
const releasesLink = { label: 'Open the Releases page', href: site.releases }

export const npmNameWarning =
  'Always use the scoped npm name, `@raultov/browser-control-mcp`. The unscoped `browser-control-mcp` on npm is a different, unrelated project.'

const npm: InstallMethod = {
  id: 'npm',
  title: 'npm / npx',
  note: 'Needs Node.js 14 or later to install. The package fetches the pre-compiled binary for your platform.',
  warning: npmNameWarning,
  snippets: [
    { label: 'Install the command', code: 'npm install -g @raultov/browser-control-mcp' },
    { label: 'Or run it once, nothing to install', code: 'npx -y @raultov/browser-control-mcp' },
  ],
}

const homebrew: InstallMethod = {
  id: 'homebrew',
  title: 'Homebrew',
  note: 'Fetches the pre-compiled binary from GitHub Releases, and `brew upgrade` keeps you current.',
  snippets: [
    { label: 'Install with Homebrew', code: 'brew install raultov/tap/browser-control-mcp' },
  ],
}

const shell: InstallMethod = {
  id: 'shell',
  title: 'Shell installer',
  note: 'Installs to `~/.cargo/bin`.',
  snippets: [
    {
      label: 'Install with curl',
      code: `curl --proto '=https' --tlsv1.2 -LsSf ${latest}.sh | sh`,
    },
  ],
}

const cargo: InstallMethod = {
  id: 'cargo',
  title: 'Cargo',
  note: 'If you already have Rust.',
  snippets: [
    { label: 'Compile from crates.io', code: 'cargo install browser-control-mcp' },
    {
      label: 'Or fetch the pre-compiled binary with cargo-binstall',
      code: 'cargo binstall browser-control-mcp',
    },
  ],
}

const clone: { label: string; code: string } = {
  label: 'Get the source',
  code: `git clone ${site.repo} && cd browser-control-mcp`,
}

export const platforms: readonly Platform[] = [
  {
    id: 'macos',
    label: 'macOS',
    methods: [
      { ...homebrew, note: `${homebrew.note} Apple Silicon and Intel.` },
      npm,
      shell,
      cargo,
      {
        id: 'manual',
        title: 'Manual download',
        note: 'The `aarch64-apple-darwin` or `x86_64-apple-darwin` `.tar.xz` archive.',
        snippets: [],
        link: releasesLink,
      },
    ],
  },
  {
    id: 'linux',
    label: 'Linux',
    intro: 'The binaries need glibc 2.35 or later: Ubuntu 22.04, Debian 12, Fedora 36 and newer.',
    methods: [
      npm,
      shell,
      { ...homebrew, note: 'If you already use Homebrew on Linux.' },
      cargo,
      {
        id: 'manual',
        title: 'Manual download',
        note: 'The `x86_64-unknown-linux-gnu` or `aarch64-unknown-linux-gnu` `.tar.xz` archive.',
        snippets: [],
        link: releasesLink,
      },
    ],
  },
  {
    id: 'windows',
    label: 'Windows',
    methods: [
      npm,
      {
        id: 'msi',
        title: 'MSI installer',
        note: 'Download the `.msi` file and double-click it.',
        snippets: [],
        link: releasesLink,
      },
      {
        id: 'powershell',
        title: 'PowerShell installer',
        note: 'A one-liner, no download by hand.',
        snippets: [
          {
            label: 'Install with PowerShell',
            code: `powershell -ExecutionPolicy Bypass -c "irm ${latest}.ps1 | iex"`,
          },
        ],
      },
      cargo,
      {
        id: 'manual',
        title: 'Manual download',
        note: 'The `x86_64-pc-windows-msvc` `.zip` archive.',
        snippets: [],
        link: releasesLink,
      },
    ],
  },
  {
    id: 'docker',
    label: 'Docker (amd64)',
    intro: 'Chrome and Firefox come inside the image, which is amd64 only.',
    methods: [
      {
        id: 'docker',
        title: 'Build and run the image',
        note: 'The container speaks MCP over stdio, so your client starts it like any other command.',
        snippets: [
          clone,
          { label: 'Build the image', code: 'docker build -t browser-control-mcp .' },
          { label: 'Run it', code: 'docker run -i --rm browser-control-mcp --headless' },
        ],
      },
    ],
  },
  {
    id: 'source',
    label: 'From source',
    intro: 'Needs a Rust toolchain.',
    methods: [
      {
        id: 'source',
        title: 'Build it yourself',
        note: 'A release build, copied to `~/.cargo/bin`.',
        snippets: [
          clone,
          { label: 'Build and install', code: 'make install' },
          { label: 'Or without make', code: 'cargo install --path . --locked' },
        ],
      },
    ],
  },
]

const order = ['npm', 'homebrew', 'shell', 'powershell', 'msi', 'cargo', 'manual']
const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length)
const withChoice = platforms.filter(({ methods }) => methods.length > 1)

/**
 * The methods of the systems that have several, each of them once: macOS, Linux
 * and Windows share most of them, and only the notes differ.
 */
export const installMethods = [
  ...new Set(withChoice.flatMap(({ methods }) => methods.map(({ id }) => id))),
]
  .sort((a, b) => rank(a) - rank(b))
  .map((id) => {
    const uses = withChoice.flatMap(({ label, methods }) =>
      methods.filter((method) => method.id === id).map((method) => ({ system: label, method })),
    )
    return {
      ...uses[0].method,
      notes: [...new Set(uses.map(({ method }) => method.note))].map((note) => ({
        note,
        systems: uses.filter(({ method }) => method.note === note).map(({ system }) => system),
      })),
    }
  })

export const browserDiscovery = [
  'Install Chrome, Firefox or both yourself: the server launches them, it does not ship them (the Docker image does).',
  'Chrome is found through `CHROME_PATH`, then `google-chrome`, `chromium` and the usual install paths. Firefox through `--firefox-path`, then `FIREFOX_PATH`, then `firefox` and the usual install paths.',
  '`CHROME_PATH` may also name another Chromium-based browser. Brave was checked; Edge, Vivaldi and others are untested.',
] as const

/** Verbatim from the README ("One-Prompt Install"). */
export const onePromptInstall = `Install and set up the browser-control-mcp MCP server on this machine. Do not launch Chrome or Firefox yourself: the server launches and manages them.

1. Install the server binary with the first method that works on this OS:
   - Homebrew available (macOS/Linux): brew install raultov/tap/browser-control-mcp
   - Node.js >= 14 available (any OS): npm install -g @raultov/browser-control-mcp
   - macOS/Linux fallback: curl --proto '=https' --tlsv1.2 -LsSf https://github.com/raultov/browser-control-mcp/releases/latest/download/browser-control-mcp-installer.sh | sh
   - Windows fallback: download and run the .msi from https://github.com/raultov/browser-control-mcp/releases/latest
   Verify with: browser-control-mcp --version (add the install dir to PATH if it is not found).

2. Register the MCP server with every AI client you detect on this machine:
   - Claude Code: claude mcp add --scope user browser-control-mcp browser-control-mcp
   - opencode: merge into ~/.config/opencode/opencode.json —
     "mcp": { "browser-control-mcp": { "type": "local", "command": ["browser-control-mcp"] } }
   - Codex CLI: append to ~/.codex/config.toml —
     [mcp_servers.browser-control-mcp]
     command = "browser-control-mcp"
   - Any other MCP-capable client (Cursor, Windsurf, VS Code, ...): add it with its own MCP settings, command "browser-control-mcp" with no arguments.

3. Report what you installed and which clients you configured, and remind me to restart each client so the MCP server loads. Do not enable --user-profile or --allow-cookie-import unless I ask for them.`
