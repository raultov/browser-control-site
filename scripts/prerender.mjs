#!/usr/bin/env node
/**
 * Last build step: renders the React tree to HTML and writes it into
 * dist/index.html, so the page has its content before (and without) any
 * JavaScript. The browser then hydrates it.
 */
import { readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from './load-ts.mjs'

const INDEX = join(ROOT, 'dist', 'index.html')
const SERVER_DIR = join(ROOT, '.ssr')
const EMPTY_ROOT = '<div id="root"></div>'

const { render } = await import(pathToFileURL(join(SERVER_DIR, 'entry-server.js')).href)
const template = await readFile(INDEX, 'utf-8')
if (!template.includes(EMPTY_ROOT)) throw new Error(`No ${EMPTY_ROOT} in dist/index.html`)

const html = render()
// The CSP has no 'unsafe-inline', so the browser would drop these silently.
const inlineStyle = html.match(/<[^>]*\sstyle="[^"]*"[^>]*>/)
if (inlineStyle) throw new Error(`Inline style in the prerendered HTML: ${inlineStyle[0]}`)

// What a section keeps closed, in a <details> or a tab, is one click away. In
// something that is closed itself it would be two.
const VOID = new Set(['br', 'img', 'input', 'wbr'])
const open = []
for (const [element, end, tag, attributes] of html.matchAll(/<(\/?)([a-z][a-z\d]*)([^>]*)>/gi)) {
  if (end) {
    if (open.pop()?.tag !== tag) throw new Error(`Unexpected ${element} in the prerendered HTML`)
  } else if (!VOID.has(tag)) {
    const closed = tag === 'details' || attributes.includes('role="tabpanel"')
    const outer = closed && open.find((parent) => parent.closed)
    if (outer) throw new Error(`Two clicks away: ${element} is inside ${outer.element}`)
    open.push({ tag, element, closed })
  }
}

await writeFile(
  INDEX,
  template.replace(EMPTY_ROOT, () => `<div id="root">${html}</div>`),
)
await rm(SERVER_DIR, { recursive: true, force: true })
console.log(`[prerender] Wrote ${html.length} characters of HTML into dist/index.html`)
