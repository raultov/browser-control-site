import { releaseFeed } from '@/data/releases'
import { site } from '@/data/site'
import type { Release } from '@/data/types'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

/** { Added: 4, Fixed: 8 } -> "4 added, 8 fixed" */
const summarize = (changes: Release['changes']) =>
  Object.entries(changes)
    .map(([type, count]) => `${count} ${type.toLowerCase()}`)
    .join(', ')

export function Releases() {
  return (
    <section id="releases" className="section" aria-labelledby="releases-title">
      <div className="container">
        <SectionHead id="releases-title" eyebrow="Releases" title="What changed lately">
          Tools, their arguments and their replies follow semantic versioning: a change that breaks
          them waits for a new major version.
        </SectionHead>
        <ol className="releases">
          {releaseFeed.entries.map(({ version, date, title, summary, changes, url }) => (
            <li key={version} className="release">
              <div className="release__meta">
                <a className="release__version" href={url} aria-label={`Release ${version}`}>
                  {version}
                </a>
                <time dateTime={date}>{date}</time>
              </div>
              <div className="release__body">
                <h3 className="release__title">
                  <RichText>{title}</RichText>
                </h3>
                <p className="release__summary">
                  <RichText>{summary}</RichText>
                </p>
                <p className="release__changes">{summarize(changes)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="note">
          <a href={site.changelog}>Read the full changelog</a>
        </p>
      </div>
    </section>
  )
}
