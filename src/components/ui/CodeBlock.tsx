import type { Snippet } from '@/data/types'
import { CodeText } from './CodeText'
import { CopyButton } from './CopyButton'

interface CodeBlockProps extends Snippet {
  /** Off when the text next to the block already says what it does. */
  showLabel?: boolean
}

export function CodeBlock({ label, code, showLabel = true }: CodeBlockProps) {
  return (
    <div>
      {showLabel && <p className="code__label">{label}</p>}
      <div className="code">
        <CopyButton text={code} label={`Copy: ${label}`} />
        <pre className="code__body">
          <code>
            <CodeText>{code}</CodeText>
          </code>
        </pre>
      </div>
    </div>
  )
}
