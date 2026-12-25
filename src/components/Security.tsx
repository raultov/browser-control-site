import { security } from '@/data/security'
import { site } from '@/data/site'
import { Disclosure } from './ui/Disclosure'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

const noteCount = security.reduce((sum, { items }) => sum + items.length, 0)

export function Security() {
  return (
    <section id="security" className="section" aria-labelledby="security-title">
      <div className="container">
        <SectionHead
          id="security-title"
          eyebrow="Security"
          title="An agent in your browser needs limits"
        >
          The risky parts are off until you turn them on, and the limits are written down.
        </SectionHead>
        <div className="columns security">
          {security.map(({ id, title, short }) => (
            <div key={id} className="column">
              <h3 className="column__title">{title}</h3>
              <p>
                <RichText>{short}</RichText>
              </p>
            </div>
          ))}
        </div>
        <Disclosure
          label="Security details"
          hint={`${noteCount} notes: defaults, flags and limits`}
        >
          <dl className="columns security security--details">
            {security.map(({ id, title, items }) => (
              <div key={id} className="column">
                <dt className="column__title">{title}</dt>
                {items.map((item) => (
                  <dd key={item}>
                    <RichText>{item}</RichText>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          <p className="note">
            <a href={`${site.repo}#security-notes`}>Read the full security notes</a>
          </p>
        </Disclosure>
      </div>
    </section>
  )
}
