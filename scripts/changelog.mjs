/**
 * Pure parsing of browser-control-mcp's CHANGELOG.md (Keep a Changelog, plus a
 * paragraph under each version that sums it up). No I/O: see
 * test/changelog.test.mjs.
 */

const TITLE_MAX = 100
const SUMMARY_MAX = 280
const CHANGE_TYPES = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security']

// `[Unreleased]` and release candidates (`[1.20.0-rc.1]`) do not match.
const VERSION_HEADING = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})[ \t]*$/gm

/** One line of prose: no links, bold or issue numbers. Code spans stay. */
function toProse(markdown) {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s*\(#\d+[^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const sentencesOf = (text) => text.split(/(?<=[.!?])\s+(?=[A-Z`"'(])/)

/** Cuts at a word, never inside a `code span`. */
export function truncate(text, max) {
  if (text.length <= max) return text
  let cut = text.slice(0, max)
  cut = cut.slice(0, Math.max(cut.lastIndexOf(' '), 0) || max)
  if ((cut.match(/`/g) ?? []).length % 2 === 1) cut = cut.slice(0, cut.lastIndexOf('`'))
  return cut.replace(/[\s,;:.(-]+$/, '') + '…'
}

/** As many whole sentences as fit, or a cut first one. */
function fitSentences(text, max) {
  let out = ''
  for (const sentence of sentencesOf(text)) {
    const next = out ? `${out} ${sentence}` : sentence
    if (next.length > max) break
    out = next
  }
  return out || truncate(text, max)
}

/** The first sentence, or only its first clause when it is a long one. */
function splitTitle(text) {
  const [first] = sentencesOf(text)
  const rest = text.slice(first.length).trim()
  if (first.length <= TITLE_MAX) return { title: first.replace(/[.:]$/, ''), rest }
  const clause = first.match(/^(.{10,}?)(?:[:;] |, (?=so ))/)
  if (clause && clause[1].length <= TITLE_MAX) {
    const tail = text.slice(clause[0].length).trim()
    return { title: clause[1], rest: tail[0].toUpperCase() + tail.slice(1) }
  }
  return { title: truncate(first, TITLE_MAX), rest: text }
}

function bulletsOf(section) {
  return section
    .split(/^- /m)
    .slice(1)
    .map((bullet) => toProse(bullet.split(/\n\s*\n/)[0]))
}

/** @returns {{ version: string, date: string, title: string, summary: string, changes: Record<string, number> }[]} */
export function parseChangelog(markdown) {
  const headings = [...markdown.matchAll(VERSION_HEADING)]
  return headings.map((heading) => {
    const [, version, date] = heading
    const after = markdown.slice(heading.index + heading[0].length)
    const end = after.search(/^## /m)
    const [intro, ...sections] = (end === -1 ? after : after.slice(0, end)).split(/^### /m)

    const changes = {}
    const bullets = []
    for (const section of sections) {
      const type = section.split('\n', 1)[0].trim()
      if (!CHANGE_TYPES.includes(type)) continue
      const found = bulletsOf(section)
      if (found.length > 0) changes[type] = found.length
      bullets.push(...found)
    }

    const source = toProse(intro) || bullets.join(' ')
    if (!source) throw new Error(`CHANGELOG section ${version} is empty`)
    const { title, rest } = splitTitle(source)
    const summary = fitSentences(rest || bullets[0] || '', SUMMARY_MAX)
    return { version, date, title, summary, changes }
  })
}
