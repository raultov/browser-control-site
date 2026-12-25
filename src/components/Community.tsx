import { site } from '@/data/site'
import { Icon, type IconName } from './ui/Icon'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

interface Channel {
  icon: IconName
  title: string
  text: string
  link: { href: string; label: string }
}

const channels: readonly Channel[] = [
  {
    icon: 'issue',
    title: 'Something does not work',
    text: 'Report it with the version, the browser and the call that failed. Feature requests go there too.',
    link: { href: site.issues, label: 'Open an issue' },
  },
  {
    icon: 'discord',
    title: 'Questions and ideas',
    text: 'Ask, show what your agent does with it, or just read. Every release is announced there.',
    link: { href: site.discord, label: 'Join the Discord server' },
  },
  {
    icon: 'plug',
    title: 'For agents',
    text: 'This site answers MCP at `/mcp`, without a key: client configuration, releases, comparison.',
    link: { href: '/llms.txt', label: 'Read llms.txt' },
  },
]

export function Community() {
  return (
    <section id="community" className="section" aria-labelledby="community-title">
      <div className="container">
        <SectionHead id="community-title" eyebrow="Community" title="Talk to us" />
        <ul className="columns community">
          {channels.map(({ icon, title, text, link }) => (
            <li key={title} className="column">
              <Icon name={icon} size={24} />
              <h3 className="column__title">{title}</h3>
              <p>
                <RichText>{text}</RichText>
              </p>
              <p className="column__link">
                <a href={link.href}>{link.label}</a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
