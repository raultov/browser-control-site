/**
 * A real debugging session, recorded with browser-control-mcp 1.19.2 on Chrome
 * 158 against a small demo page. Firefox 162 takes the same calls and gives
 * the same replies, except for the column `step_over` stops at. Replies are
 * verbatim but shortened: whole lines and fields were left out, never changed.
 */

export const sessionVersion = '1.19.2'
export const sessionUrl = 'localhost:8080/cart.js'
export const sessionFile = 'cart.js'

/** Lines 2 to 6 of the demo script, numbered from 0 as the server does. */
export const sessionCode = [
  { line: 2, code: 'function applyCode(price, code) {' },
  { line: 3, code: '  const rate = RATES[code]' },
  { line: 4, code: '  const total = price * (1 - rate)' },
  { line: 5, code: '  return total' },
  { line: 6, code: '}' },
] as const

export interface SessionStep {
  id: string
  title: string
  text: string
  tool: string
  args: string
  reply: string
  /** What the editor shows after this call. */
  view: { found?: number; breakpoint?: number; paused?: number }
}

export const sessionSteps: readonly SessionStep[] = [
  {
    id: 'find',
    title: 'Find the line',
    text: 'The page shows a total of `NaN`. The agent searches the scripts the page loaded.',
    tool: 'search_scripts',
    args: '{ "query": "1 - rate" }',
    reply: `"lineNumber": 4,
"linePreview": "const total = price * (1 - rate)"`,
    view: { found: 4 },
  },
  {
    id: 'break',
    title: 'Set a breakpoint',
    text: 'It can carry a condition, or log a value and never pause.',
    tool: 'set_breakpoint',
    args: '{ "url": "http://localhost:8080/cart.js", "line_number": 4 }',
    reply: `Breakpoint set.
"breakpoint_id": "bp-1",
"resolved": true`,
    view: { breakpoint: 4 },
  },
  {
    id: 'trigger',
    title: 'Trigger it',
    text: 'A real click. The reply says at once that the page paused, and where.',
    tool: 'click_element',
    args: '{ "selector": "#apply" }',
    reply:
      'The page paused in the debugger at http://localhost:8080/cart.js line 4, column 16 (0-based)',
    view: { breakpoint: 4, paused: 4 },
  },
  {
    id: 'look',
    title: 'Look inside',
    text: 'Locals of the paused frame, or of any caller. The code is `spring`, the table has `SPRING`: that is the bug.',
    tool: 'evaluate_on_call_frame',
    args: '{ "expression": "({ code, known: Object.keys(RATES) })" }',
    reply: '"value": {"code":"spring","known":["SPRING","VIP"]}',
    view: { breakpoint: 4, paused: 4 },
  },
  {
    id: 'step',
    title: 'Step',
    text: 'Over, into or out. Each reply says where the thread stopped next.',
    tool: 'step_over',
    args: '{}',
    reply: `Stepped over to the next expression in the debugger.
"line_number": 5,
"paused": true`,
    view: { breakpoint: 4, paused: 5 },
  },
  {
    id: 'resume',
    title: 'Let it go on',
    text: 'The page runs again, and the agent goes to fix the code.',
    tool: 'resume',
    args: '{}',
    reply: `Debugger execution resumed.
"paused": false`,
    view: { breakpoint: 4 },
  },
]
