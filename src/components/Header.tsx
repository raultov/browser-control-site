import { useRef } from 'react'
import { site } from '@/data/site'
import { Icon } from './ui/Icon'

const links = [
  { href: '#debugger', label: 'Debugger' },
  { href: '#features', label: 'Features' },
  { href: '#tools', label: 'Tools' },
  { href: '#comparison', label: 'Comparison' },
  { href: '#install', label: 'Install' },
  { href: '#releases', label: 'Releases' },
]

export function Header() {
  const nav = useRef<HTMLElement>(null)

  // On a narrow screen the links are a popover, which only closes by itself
  // when the visitor taps outside it.
  const closeMenu = () => {
    if (nav.current?.matches(':popover-open')) nav.current.hidePopover()
  }

  return (
    <header className="header">
      <div className="container header__inner">
        <a className="header__logo" href="#top">
          <img src="/logo.svg" alt={site.name} width="118" height="36" />
        </a>
        <nav id="menu" ref={nav} popover="auto" className="nav" aria-label="Main">
          <ul className="nav__list" onClick={closeMenu}>
            {links.map(({ href, label }) => (
              <li key={href}>
                <a className="nav__link" href={href}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="button button--small header__github" href={site.repo}>
          <Icon name="github" size={16} />
          GitHub
        </a>
        <button type="button" className="button button--small header__menu" popoverTarget="menu">
          <Icon name="menu" size={16} />
          Menu
        </button>
      </div>
    </header>
  )
}
