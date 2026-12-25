import type { ReactNode } from 'react'

interface SectionHeadProps {
  id: string
  eyebrow: string
  title: string
  children?: ReactNode
}

export function SectionHead({ id, eyebrow, title, children }: SectionHeadProps) {
  return (
    <div className="head">
      <p className="head__eyebrow">
        <span className="dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id={id} className="head__title">
        {title}
      </h2>
      {children && <p className="head__text">{children}</p>}
    </div>
  )
}
