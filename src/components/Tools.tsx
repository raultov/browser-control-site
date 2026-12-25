import { site } from '@/data/site'
import {
  browsers,
  defaultToolCount,
  defaultTools,
  optInToolCount,
  platformsNote,
  toolGroups,
} from '@/data/tools'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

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
          Every listed tool costs context on every turn. The niche and the risky ones stay off until
          you turn on their group.
        </SectionHead>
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
          <div className="tools__opt-in">
            <h3 className="tools__title">
              Opt-in, with <code>--tool-groups</code>
            </h3>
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
        <h3 className="browsers__title">Two real browsers, each over its own protocols</h3>
        <ul className="columns browsers">
          {browsers.map(({ name, protocol, validated, only }) => (
            <li key={name} className="column">
              <h4 className="column__title">{name}</h4>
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
      </div>
    </section>
  )
}
