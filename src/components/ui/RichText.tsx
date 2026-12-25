import { CodeText } from './CodeText'

/**
 * Plain text whose `code` spans are written in backticks, as in src/data/.
 *
 * What touches a span stays with it. A line may always break next to an inline
 * block, so without this a comma could end up at the start of a line.
 */
export function RichText({ children }: { children: string }) {
  return children.split(/([^\s`]*`[^`]+`[^\s`]*)/).map((part, index) => {
    if (index % 2 === 0) return part
    const [before, text, after] = part.split('`')
    const code = (
      <code key={index}>
        <CodeText>{text}</CodeText>
      </code>
    )
    return before || after ? (
      <span key={index} className="unbroken">
        {before}
        {code}
        {after}
      </span>
    ) : (
      code
    )
  })
}
