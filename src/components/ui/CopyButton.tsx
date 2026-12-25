import { useEffect, useState } from 'react'
import { Icon } from './Icon'

interface CopyButtonProps {
  text: string
  /** Accessible name; start it with "Copy" so it contains the visible text. */
  label: string
  /** Visible text. */
  children?: string
  className?: string
}

export function CopyButton({ text, label, children = 'Copy', className = '' }: CopyButtonProps) {
  const [outcome, setOutcome] = useState<'copied' | 'failed' | null>(null)

  useEffect(() => {
    if (!outcome) return
    const timer = setTimeout(() => setOutcome(null), 2000)
    return () => clearTimeout(timer)
  }, [outcome])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setOutcome('copied')
    } catch {
      setOutcome('failed')
    }
  }

  const status = { copied: 'Copied', failed: 'Copy failed: select the text' }
  return (
    <span className={`copy ${className}`}>
      <button type="button" className="copy__button" aria-label={label} onClick={copy}>
        <Icon name={outcome === 'copied' ? 'check' : 'copy'} size={16} />
        {children}
      </button>
      {/* Outside the button: its aria-label would silence a live region inside. */}
      <span className="copy__status" role="status">
        {outcome && status[outcome]}
      </span>
    </span>
  )
}
