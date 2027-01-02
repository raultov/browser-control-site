import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { loadTs } from '../scripts/load-ts.mjs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf-8')
const { site } = await loadTs('src/data/site.ts')
const { releaseFeed } = await loadTs('src/data/releases.ts')

describe('index.html', () => {
  const html = read('index.html')
  const attribute = (selector, name) =>
    new RegExp(`<[^>]*${selector}[^>]*\\s${name}="([^"]*)"`).exec(html.replace(/\s+/g, ' '))?.[1]

  it('has the title, description and address of src/data/site.ts everywhere', () => {
    assert.ok(html.includes(`<title>${site.title}</title>`))
    for (const [selector, expected] of [
      ['name="description"', site.description],
      ['property="og:title"', site.title],
      ['property="og:description"', site.description],
      ['property="og:url"', `${site.url}/`],
      ['name="twitter:title"', site.title],
      ['name="twitter:description"', site.description],
      ['property="og:image"', `${site.url}/og-image.png`],
      ['name="twitter:image"', `${site.url}/og-image.png`],
    ]) {
      assert.equal(attribute(selector, 'content'), expected, selector)
    }
    assert.equal(attribute('rel="canonical"', 'href'), `${site.url}/`)
  })

  it('fits what search engines show', () => {
    assert.ok(site.title.length <= 60, `title: ${site.title.length}`)
    assert.ok(site.description.length <= 160, `description: ${site.description.length}`)
  })
})

describe('files for crawlers and agents', () => {
  it('point at the canonical host', () => {
    assert.match(
      read('public/robots.txt'),
      /^Sitemap: https:\/\/browsercontrol\.dev\/sitemap\.xml$/m,
    )
    assert.ok(read('public/sitemap.xml').includes(`<loc>${site.url}/</loc>`))
  })

  it('llms.txt starts with a title and has the latest release', () => {
    const llms = read('public/llms.txt')
    assert.match(llms, /^# Browser Control\n\n> /)
    assert.ok(llms.includes(`version ${releaseFeed.entries[0].version} `))
    assert.ok(llms.includes('Measured on 2027-01-02 with browser-control-mcp 1.22.0'))
    assert.ok(llms.includes('Features checked on 2026-12-20 with browser-control-mcp 1.13.0'))
  })
})
