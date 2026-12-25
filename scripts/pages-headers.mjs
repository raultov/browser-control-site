/**
 * Reads a Cloudflare Pages `_headers` file, so `vite preview` (and therefore
 * every local audit) serves the site with the headers production sends: a CSP
 * violation shows up here, not after the deploy.
 *
 * Supports what `public/_headers` uses: `#` comments, a URL pattern per block
 * with `*` wildcards, `Name: value` lines and `! Name` to drop a header.
 */

/** @returns {{ pattern: string, set: [string, string][], unset: string[] }[]} */
export function parseHeaders(text) {
  const rules = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    if (!/^\s/.test(raw)) {
      rules.push({ pattern: line, set: [], unset: [] })
      continue
    }
    const rule = rules.at(-1)
    if (!rule) throw new Error(`Header line before any URL pattern: "${line}"`)
    if (line.startsWith('!')) {
      rule.unset.push(line.slice(1).trim())
      continue
    }
    const colon = line.indexOf(':')
    if (colon < 1) throw new Error(`Not a "Name: value" line: "${line}"`)
    rule.set.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()])
  }
  return rules
}

function matches(pattern, path) {
  const source = pattern
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*')
  return new RegExp(`^${source}$`).test(path)
}

/** Headers for one path. Every matching rule applies; a later one wins. */
export function headersFor(rules, path) {
  const headers = new Map()
  for (const rule of rules) {
    if (!matches(rule.pattern, path)) continue
    for (const name of rule.unset) headers.delete(name.toLowerCase())
    for (const [name, value] of rule.set) headers.set(name.toLowerCase(), [name, value])
  }
  return Object.fromEntries(headers.values())
}
