import type { ReactNode } from 'react'

interface DisclosureProps {
  label: ReactNode
  /** What is inside, in a few words. */
  hint?: ReactNode
  /** In a column or a box: no lines around it. */
  small?: boolean
  id?: string
  children: ReactNode
}

/**
 * Closed until somebody opens it. A native <details>: it needs no JavaScript,
 * works with the keyboard, and keeps its text in the page, where crawlers and
 * the browser's own search find it.
 */
export function Disclosure({ label, hint, small = false, id, children }: DisclosureProps) {
  return (
    <details id={id} className={small ? 'more more--small' : 'more'}>
      <summary className="more__summary">
        <span className="more__label">{label}</span>{' '}
        {hint && <span className="more__hint">{hint}</span>}
      </summary>
      <div className="more__body">{children}</div>
    </details>
  )
}
