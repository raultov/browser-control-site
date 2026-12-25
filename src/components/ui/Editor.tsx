import { sessionCode, type SessionStep } from '@/data/session'

/** The demo script as a debugger shows it: gutter, breakpoint, paused line. */
export function Editor({ found, breakpoint, paused }: SessionStep['view']) {
  return (
    <ol className="editor">
      {sessionCode.map(({ line, code }) => {
        const state =
          line === paused ? ' editor__line--paused' : line === found ? ' editor__line--found' : ''
        return (
          <li key={line} className={`editor__line${state}`}>
            <span className="editor__gutter">
              {line === breakpoint && <span className="dot editor__dot" aria-hidden="true" />}
              {line}
            </span>
            <code className="editor__code">{code}</code>
            {line === breakpoint && <span className="visually-hidden"> (breakpoint)</span>}
            {line === paused && <span className="visually-hidden"> (paused here)</span>}
          </li>
        )
      })}
    </ol>
  )
}

/** One tool call of the agent and what the server answered. */
export function ToolCall({ tool, args, reply }: Pick<SessionStep, 'tool' | 'args' | 'reply'>) {
  return (
    <div className="call">
      <p className="call__request">
        <span className="call__tool">{tool}</span> {args}
      </p>
      <p className="call__reply">{reply}</p>
    </div>
  )
}
