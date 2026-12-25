/** Where a name that is longer than its line may break: snake_|case, camel|Case. */
function Name({ children }: { children: string }) {
  return children
    .split(/(?<=[a-z]_)|(?<=[a-z])(?=[A-Z])/)
    .flatMap((part, index) => (index === 0 ? [part] : [<wbr key={index} />, part]))
}

/**
 * Code that wraps at spaces, and in a long URL at slashes. A browser would
 * break after any hyphen, and leave the two of `--tool-groups` on two lines.
 */
export function CodeText({ children }: { children: string }) {
  return children.split(/([^\s/]*-[^\s/]*\/?)/).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="word">
        <Name>{part}</Name>
      </span>
    ) : (
      <Name key={index}>{part}</Name>
    ),
  )
}
