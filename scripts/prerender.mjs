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

await writeFile(
  INDEX,
  template.replace(EMPTY_ROOT, () => `<div id="root">${html}</div>`),
)
await rm(SERVER_DIR, { recursive: true, force: true })
console.log(`[prerender] Wrote ${html.length} characters of HTML into dist/index.html`)
