/** Where a name may break when it is longer than its line: snake_|case, camel|Case. */
function LongName({ children }: { children: string }) {
  return children
    .split(/(?<=[a-z]_)|(?<=[a-z])(?=[A-Z])/)
    .flatMap((part, index) => (index === 0 ? [part] : [<wbr key={index} />, part]))
}

const markLongNames = (text: string) =>
  text
    .split(/(\S{16,})/)
    .map((part, index) => (index % 2 === 1 ? <LongName key={index}>{part}</LongName> : part))

/**
 * Code that wraps at spaces, and in a long URL at slashes. A browser would
 * break after any hyphen, and leave the two of `--tool-groups` on two lines.
 */
export function CodeText({ children }: { children: string }) {
  return children.split(/([^\s/]*-[^\s/]*\/?)/).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="word">
        {markLongNames(part)}
      </span>
    ) : (
      markLongNames(part)
    ),
  )
}
