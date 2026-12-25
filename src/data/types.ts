/**
 * Everything in src/data/ is plain, serializable data with no React in it: the
 * page, llms.txt, the JSON-LD and the agent tools all read the same values.
 *
 * Strings may carry `code` spans in backticks; the page renders them as <code>.
 */

export interface Snippet {
  /** What the snippet does; also names its copy button. */
  label: string
  code: string
}

export type PlatformId = 'macos' | 'linux' | 'windows' | 'docker' | 'source'

export interface InstallMethod {
  id: string
  title: string
  note: string
  /** Stands next to the command wherever the page shows it. */
  warning?: string
  snippets: readonly Snippet[]
  link?: { label: string; href: string }
}

export interface Platform {
  id: PlatformId
  label: string
  intro?: string
  methods: readonly InstallMethod[]
}

export type ServerId = 'browserControl' | 'playwright' | 'devtools' | 'selenium'

export interface ComparisonCell {
  /** Set only where the README marks the cell with ✓ or ✗. */
  mark?: 'yes' | 'no'
  text?: string
  detail?: string
}

export interface ComparisonRow {
  label: string
  detail?: string
  /** Part of the short overview the `compare-with-alternatives` tool gives. */
  headline?: true
  cells: Readonly<Record<ServerId, ComparisonCell>>
}

export interface ComparisonGroup {
  id: string
  title: string
  rows: readonly ComparisonRow[]
}

export type ChangeType = 'Added' | 'Changed' | 'Deprecated' | 'Removed' | 'Fixed' | 'Security'

export interface Release {
  version: string
  /** ISO date (YYYY-MM-DD). */
  date: string
  title: string
  summary: string
  /** Entries per CHANGELOG section, e.g. `{ "Fixed": 10 }`. */
  changes: Readonly<Partial<Record<ChangeType, number>>>
  url: string
}

export interface ReleaseFeed {
  /** When the entries last changed, not when they were last checked. */
  updatedAt: string
  entries: readonly Release[]
}
