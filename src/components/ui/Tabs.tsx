import type { KeyboardEvent, ReactNode } from 'react'

/** WAI-ARIA tabs: arrows, Home and End move and select; one tab stop. */

const tabId = (group: string, id: string) => `${group}-tab-${id}`
const panelId = (group: string, id: string) => `${group}-panel-${id}`

interface TabListProps<Id extends string> {
  group: string
  label: string
  tabs: readonly { id: Id; label: ReactNode; name?: string }[]
  active: Id
  onSelect: (id: Id) => void
  vertical?: boolean
  className?: string
}

export function TabList<Id extends string>({
  group,
  label,
  tabs,
  active,
  onSelect,
  vertical = false,
  className = 'tabs',
}: TabListProps<Id>) {
  const onKeyDown = (event: KeyboardEvent) => {
    const last = tabs.length - 1
    const current = tabs.findIndex((tab) => tab.id === active)
    const previous = current === 0 ? last : current - 1
    const next = current === last ? 0 : current + 1
    const moves: Record<string, number> = {
      ArrowLeft: previous,
      ArrowRight: next,
      Home: 0,
      End: last,
      ...(vertical ? { ArrowUp: previous, ArrowDown: next } : {}),
    }
    const target = moves[event.key]
    if (target === undefined) return
    event.preventDefault()
    onSelect(tabs[target].id)
    document.getElementById(tabId(group, tabs[target].id))?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      className={className}
      onKeyDown={onKeyDown}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={tabId(group, tab.id)}
          aria-label={tab.name}
          aria-selected={tab.id === active}
          aria-controls={panelId(group, tab.id)}
          tabIndex={tab.id === active ? 0 : -1}
          className={`${className}__tab`}
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

interface TabPanelProps {
  group: string
  id: string
  active: string
  /** Shown only without JavaScript, when there are no tabs to say it. */
  name?: string
  className?: string
  children: ReactNode
}

/** Inactive panels stay in the page, hidden: crawlers and agents read them. */
export function TabPanel({ group, id, active, name, className, children }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={panelId(group, id)}
      aria-labelledby={tabId(group, id)}
      tabIndex={0}
      hidden={id !== active}
      data-name={name}
      className={className}
    >
      {children}
    </div>
  )
}
