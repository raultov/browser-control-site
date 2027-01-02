#!/usr/bin/env node
/**
 * Writes public/llms.txt and public/sitemap.xml from the data of the page.
 * Runs before every build; the results are committed, and change only when the
 * data does. (The JSON-LD is added by vite.config.ts, from src/seo/head.ts.)
 */
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { loadTs, ROOT } from './load-ts.mjs'

const [
  { site },
  { features },
  { platforms, npmNameWarning, onePromptInstall },
  { clients, clientConfig },
  { defaultTools, defaultToolCount, toolGroups, optInToolCount, browsers },
  { allRows, checked, measured, servers },
  { security },
  { releaseFeed },
  { portableTools },
  { webMcpTools },
] = await Promise.all(
  [
    'src/data/site.ts',
    'src/data/features.ts',
    'src/data/install.ts',
    'src/data/clients.ts',
    'src/data/tools.ts',
    'src/data/comparison.ts',
    'src/data/security.ts',
    'src/data/releases.ts',
    'src/toolcore/index.ts',
    'src/webmcp/register.ts',
  ].map(loadTs),
)

const latest = releaseFeed.entries[0]
const code = (text, language = '') => `\`\`\`${language}\n${text}\n\`\`\``
const list = (items) => items.map((item) => `- ${item}`).join('\n')

function installSection() {
  return platforms
    .map(({ label, intro, methods }) => {
      const lines = methods.flatMap(({ title, note, snippets, link }) => [
        `- ${title}: ${note}${link ? ` [${link.label}](${link.href})` : ''}`,
        ...snippets.map(({ label: purpose, code: command }) => `  - ${purpose}: \`${command}\``),
      ])
      return [`### ${label}`, ...(intro ? [intro] : []), lines.join('\n')].join('\n\n')
    })
    .join('\n\n')
}

function cellText({ mark, text, detail }) {
  const main = [mark, text].filter(Boolean).join(': ')
  return (detail ? `${main} (${detail})` : main).replaceAll('|', '\\|')
}

function comparisonTable() {
  const row = (cells) => `| ${cells.join(' | ')} |`
  return [
    row(['', ...servers.map(({ name, version }) => `${name} ${version}`)]),
    row(['---', ...servers.map(() => '---')]),
    ...allRows
      .filter(({ headline }) => headline)
      .map(({ label, cells }) => row([label, ...servers.map(({ id }) => cellText(cells[id]))])),
  ].join('\n')
}

const llms = `# Browser Control

> ${site.product} is an MCP server that lets an AI agent control and debug real Chrome and Firefox: breakpoints, call frames, stepping, navigation, input, screenshots, console and network. One native binary, MIT license, version ${latest.version} (${latest.date}).

- [Source and full README](${site.readme})
- [npm package](${site.npm}), [crate](${site.crate}), [releases](${site.releases})
- ${npmNameWarning}

## Install

Prompt for an agent that can run commands:

${code(onePromptInstall)}

${installSection()}

## Add it to an AI client

${clients
  .map(
    ({ id, label, target }) =>
      `### ${label}\n\n${target}:\n\n${code(clientConfig(id, { debug: true, browser: 'chrome' }))}`,
  )
  .join('\n\n')}

\`--tool-groups debug\` lists the JavaScript debugger tools. For Firefox add \`--browser firefox\`, or let the agent open it with \`open_instance\`.

## What it does

${list(features.map(({ title, text }) => `${title}: ${text}`))}

## Browsers

${list(browsers.map(({ name, protocol, validated, only }) => `${name}: ${protocol}. Validated with ${validated}. ${only}`))}

## Tools

${defaultToolCount} tools are listed by default:

${list(defaultTools.map(({ title, tools }) => `${title}: ${tools.map((tool) => `\`${tool}\``).join(', ')}`))}

${optInToolCount} more are listed with \`--tool-groups <group>\`, or \`--tool-groups all\`:

${list(toolGroups.map(({ id, title, tools, why }) => `\`${id}\` (${title}): ${tools.map((tool) => `\`${tool}\``).join(', ')}. ${why}`))}

## Comparison

${measured.note}. ${measured.setup} ${checked.note}. [All the rows](${site.url}/#comparison), [method](${measured.source}).

${comparisonTable()}

## Security

${security.map(({ title, items }) => `### ${title}\n\n${list(items)}`).join('\n\n')}

## Latest releases

${list(releaseFeed.entries.map(({ version, date, title, summary, url }) => `[${version}](${url}) (${date}): ${title}. ${summary}`))}

## This site for agents

- MCP endpoint: \`POST ${site.url}/mcp\`. Streamable HTTP, stateless, no authentication. It gives facts about ${site.product}; it does not control a browser.
- Claude Code: \`claude mcp add --transport http browser-control-site ${site.url}/mcp\`
- In a browser with WebMCP, ${site.url} registers the same tools and \`get-install-command\`.

Tools:

${list(
  webMcpTools.map(({ name, description }) => {
    const where = portableTools.some((tool) => tool.name === name) ? '' : ' (WebMCP only)'
    return `\`${name}\`${where}: ${description}`
  }),
)}

## Support

- [GitHub Issues](${site.issues}): bugs and feature requests
- [Discord](${site.discord}): questions and announcements
`

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site.url}/</loc>
    <lastmod>${releaseFeed.updatedAt.slice(0, 10)}</lastmod>
  </url>
</urlset>
`

await writeFile(join(ROOT, 'public', 'llms.txt'), llms)
await writeFile(join(ROOT, 'public', 'sitemap.xml'), sitemap)
console.log(`[generate-agent-assets] Wrote llms.txt (${llms.length} characters) and sitemap.xml`)
