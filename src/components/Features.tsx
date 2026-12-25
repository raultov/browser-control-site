import { features, type FeatureId } from '@/data/features'
import { Icon, type IconName } from './ui/Icon'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

const icons: Record<FeatureId, IconName> = {
  browsers: 'browsers',
  snapshots: 'outline',
  reactions: 'reply',
  logs: 'logs',
  audits: 'gauge',
  secrets: 'lock',
}

export function Features() {
  return (
    <section id="features" className="section" aria-labelledby="features-title">
      <div className="container">
        <SectionHead
          id="features-title"
          eyebrow="Features"
          title="Made for agents that work on real pages"
        >
          Every reply is written for a model: short, with what changed and what to do next.
        </SectionHead>
        <ul className="columns features">
          {features.map(({ id, title, text, proof }) => (
            <li key={id} className="column features__item">
              <Icon name={icons[id]} size={24} />
              <h3 className="column__title">{title}</h3>
              <p>
                <RichText>{text}</RichText>
              </p>
              <p className="features__proof">{proof}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
