import { site } from '@/data/site'
import {
  browsers,
  defaultToolCount,
  defaultTools,
  optInToolCount,
  platformsNote,
  toolGroups,
} from '@/data/tools'
import { Disclosure } from './ui/Disclosure'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

const optInTitle = (
  <>
    Opt-in, with <code>--tool-groups</code>
  </>
)

function ToolCount({ tools }: { tools: readonly string[] }) {
  return (
    <dd className="tool-count">
      {tools.length}
      <span className="visually-hidden"> tools</span>
    </dd>
  )
}

function ToolNames({ tools }: { tools: readonly string[] }) {
  return (
    <ul className="tool-names">
      {tools.map((tool) => (
        <li key={tool}>
          <code>{tool}</code>
        </li>
      ))}
    </ul>
  )
}

export function Tools() {
  return (
    <section id="tools" className="section" aria-labelledby="tools-title">
      <div className="container">
        <SectionHead
          id="tools-title"
          eyebrow="Tools"
          title={`${defaultToolCount} tools by default, ${optInToolCount} more when you ask`}
        >
          Every listed tool costs context on every turn, so the niche and the risky ones stay off
          until you turn on their group.
        </SectionHead>
        <div className="tools tools--map">
          <div>
            <h3 className="tools__title">Always on</h3>
            <dl>
              {defaultTools.map(({ title, tools }) => (
                <div key={title} className="tool-row">
                  <dt>{title}</dt>
                  <ToolCount tools={tools} />
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="tools__title">{optInTitle}</h3>
            <dl>
              {toolGroups.map(({ id, title, tools }) => (
                <div key={id} className="tool-row tool-row--group">
                  <dt>
                    <code>{id}</code> <span>{title}</span>
                  </dt>
                  <ToolCount tools={tools} />
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Disclosure
          label={`View all ${defaultToolCount + optInToolCount} tools`}
          hint="Every name, and why a group is opt-in"
        >
          <div className="tools">
            <div className="tools__default">
              <h3 className="tools__title">Always on</h3>
              {defaultTools.map(({ title, tools }) => (
                <div key={title} className="tools__set">
                  <h4 className="tools__set-title">{title}</h4>
                  <ToolNames tools={tools} />
                </div>
              ))}
            </div>
            <div>
              <h3 className="tools__title">{optInTitle}</h3>
              {toolGroups.map(({ id, title, tools, why }) => (
                <div key={id} className="tools__set">
                  <h4 className="tools__set-title">
                    <code className="tools__flag">{id}</code> {title}
                  </h4>
                  <p className="tools__why">{why}</p>
                  <ToolNames tools={tools} />
                </div>
              ))}
            </div>
          </div>
        </Disclosure>
        <Disclosure
          label="Chrome and Firefox, side by side"
          hint="Protocols, gaps and validated versions"
        >
          <ul className="columns browsers">
            {browsers.map(({ name, protocol, validated, only }) => (
              <li key={name} className="column">
                <h3 className="column__title">{name}</h3>
                <p>{protocol}.</p>
                <p>
                  <RichText>{only}</RichText>
                </p>
                <p className="browsers__validated">Validated with {validated}</p>
              </li>
            ))}
          </ul>
          <p className="note">
            {platformsNote} <a href={`${site.repo}#feature-matrix`}>See every tool, per browser</a>
          </p>
        </Disclosure>
      </div>
    </section>
  )
}
