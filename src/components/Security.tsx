import { security } from '@/data/security'
import { site } from '@/data/site'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

export function Security() {
  return (
    <section id="security" className="section" aria-labelledby="security-title">
      <div className="container">
        <SectionHead
          id="security-title"
          eyebrow="Security"
          title="An agent in your browser needs limits"
        >
          The risky parts are off until you turn them on. What the safeguards do not cover is
          written down too.
        </SectionHead>
        <div className="columns security">
          {security.map(({ id, title, items }) => (
            <div key={id} className="column">
              <h3 className="column__title">{title}</h3>
              <ul className="security__list">
                {items.map((item) => (
                  <li key={item}>
                    <RichText>{item}</RichText>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="note">
          <a href={`${site.repo}#security-notes`}>Read the full security notes</a>
        </p>
      </div>
    </section>
  )
}
