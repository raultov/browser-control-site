import { site } from '@/data/site'

const links = [
  { href: site.repo, label: 'GitHub' },
  { href: site.npm, label: 'npm' },
  { href: site.crate, label: 'crates.io' },
  { href: site.glama, label: 'Glama' },
  { href: site.discord, label: 'Discord' },
  { href: site.siteRepo, label: 'Source of this site' },
]

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <img src="/logo.svg" alt={site.name} width="118" height="36" loading="lazy" />
        <nav aria-label="Project links">
          <ul className="footer__links">
            {links.map(({ href, label }) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="footer__legal">
          {site.product} is free software under the MIT license. Chrome is a trademark of Google LLC
          and Firefox of the Mozilla Foundation. This project is not affiliated with either, nor
          with the other tools named here.
        </p>
      </div>
    </footer>
  )
}
