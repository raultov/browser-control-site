import { releaseFeed } from '@/data/releases'
import { site } from '@/data/site'
import type { Release } from '@/data/types'
import { Disclosure } from './ui/Disclosure'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

const [latest, ...older] = releaseFeed.entries

/** { Added: 4, Fixed: 8 } -> "4 added, 8 fixed" */
const summarize = (changes: Release['changes']) =>
  Object.entries(changes)
    .map(([type, count]) => `${count} ${type.toLowerCase()}`)
    .join(', ')

function ReleaseEntry({ version, date, title, summary, changes, url }: Release) {
  const counts = summarize(changes)
  return (
    <article className="release">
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
        {counts && <p className="release__changes">{counts}</p>}
      </div>
    </article>
  )
}

export function Releases() {
  return (
    <section id="releases" className="section" aria-labelledby="releases-title">
      <div className="container">
        <SectionHead id="releases-title" eyebrow="Releases" title="What changed lately">
          Semantic versioning covers the tools, their arguments and their replies.
        </SectionHead>
        <ReleaseEntry {...latest} />
        {older.length > 0 && (
          <Disclosure
            label="Older releases"
            hint={`${older.length} more, back to ${older[older.length - 1].version}`}
          >
            <ol className="releases">
              {older.map((release) => (
                <li key={release.version}>
                  <ReleaseEntry {...release} />
                </li>
              ))}
            </ol>
          </Disclosure>
        )}
        <p className="note">
          <a href={site.changelog}>Read the full changelog</a>
        </p>
      </div>
    </section>
  )
}
