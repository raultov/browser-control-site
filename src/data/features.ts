export type FeatureId = 'browsers' | 'snapshots' | 'reactions' | 'logs' | 'audits' | 'secrets'

export interface Feature {
  id: FeatureId
  title: string
  /** What the page shows before anybody opens the details. */
  short: string
  text: string
  /** A real flag, tool or reply that shows it. */
  proof: string
}

/** Every claim is in the README of browser-control-mcp. */
export const features: readonly Feature[] = [
  {
    id: 'browsers',
    title: 'Chrome and Firefox, same calls',
    short: 'One server drives both, and several of each at once.',
    text: 'One server drives both, and several of each at once. Your agent reproduces a bug in one and checks it in the other without learning a second set of tools.',
    proof: '--browser firefox',
  },
  {
    id: 'snapshots',
    title: 'Snapshots that fit the context',
    short: 'A page outline with a size limit, and a search for the rest.',
    text: 'A page outline stops at 50,000 characters, and `find_in_snapshot` searches the rest. Its element refs work in every tool that takes a selector.',
    proof: 'snapshot  find_in_snapshot',
  },
  {
    id: 'reactions',
    title: 'Replies that say what happened',
    short: 'After a click or a key, the reply tells how the page reacted.',
    text: 'After a click or a key the reply tells how the page reacted, and names the tab, download, dialog or error that came with it. A covered element fails at once, naming what covers it.',
    proof: 'The page reacted (the DOM changed, 1 request(s)) and settled after 134 ms.',
  },
  {
    id: 'logs',
    title: 'Console, network, WebSockets',
    short: 'From the page, its workers and its frames, one line each.',
    text: 'Messages, requests and WebSocket frames of the page, its workers and its frames of another origin, one line each.',
    proof: 'get_console_logs  get_network_logs  get_issues',
  },
  {
    id: 'audits',
    title: 'Performance and page audits',
    short: 'Web vitals, accessibility, SEO and Lighthouse-style scores.',
    text: 'Web vitals with what explains them, accessibility, SEO and best-practices checks on both browsers, and Lighthouse-style scores from 0 to 100.',
    proof: 'audit_page  lighthouse_report',
  },
  {
    id: 'secrets',
    title: 'Secrets stay out of the chat',
    short: 'Every reply masks the values you list in a file.',
    text: 'Give it a file of known values: every reply shows them masked, and the agent can still type them into a form. Credential headers are hidden by default.',
    proof: '<secret:PASSWORD>',
  },
]
