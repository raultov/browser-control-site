import { useState } from 'react'
import { charts, comparisonTabs, figure, measured, servers } from '@/data/comparison'
import type { ComparisonCell, ComparisonGroup } from '@/data/types'
import { CodeText } from './ui/CodeText'
import { Icon } from './ui/Icon'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'
import { TabList, TabPanel } from './ui/Tabs'

type TabId = (typeof comparisonTabs)[number]['id']

const [own, ...others] = servers
const tabs = comparisonTabs.map(({ id, label }) => ({ id, label }))

/** "Playwright MCP" -> "Playwright": three names fit in a row of a phone. */
const shortName = (name: string) => name.replace(/[ -]mcp$/i, '')

function Chart({ title, note, row }: (typeof charts)[number]) {
  const bars = servers.map(({ id, name }) => {
    const text = row.cells[id].text!
    return { id, name, text, value: figure(text) }
  })
  const max = Math.max(...bars.map((bar) => bar.value))
  return (
    <figure className="column">
      <figcaption>
        <h3 className="column__title">{title}</h3>
        <p className="chart__note">
          <RichText>{note}</RichText>
        </p>
      </figcaption>
      <dl className="chart__bars">
        {bars.map(({ id, name, text, value }) => (
          <div key={id} className={id === own.id ? 'chart__row chart__row--own' : 'chart__row'}>
            <dt>{name}</dt>
            <dd className="chart__value">
              {text}
              <svg className="chart__bar" width="100%" height="8" aria-hidden="true">
                <rect width="100%" height="8" rx="4" className="chart__track" />
                <rect width={`${((100 * value) / max).toFixed(2)}%`} height="8" rx="4" />
              </svg>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}

function Cell({ mark, text, detail }: ComparisonCell) {
  return (
    <div className="cell">
      {mark && (
        <span className={`cell__mark cell__mark--${mark}`}>
          <Icon name={mark === 'yes' ? 'check' : 'cross'} size={18} />
          <span className="visually-hidden">{mark === 'yes' ? 'Yes' : 'No'}</span>
        </span>
      )}
      <div>
        {text && (
          <span className="cell__text">
            <RichText>{text}</RichText>
          </span>
        )}
        {detail && (
          <span className="cell__detail">
            <RichText>{detail}</RichText>
          </span>
        )}
      </div>
    </div>
  )
}

/*
 * The roles look redundant, but on a narrow screen the CSS lays the rows out
 * as grids, and `display: grid` takes the native table semantics away.
 */
interface ComparisonTableProps {
  label: string
  groups: readonly ComparisonGroup[]
  /** The cells are figures, set in the monospaced font. */
  data: boolean
}

function ComparisonTable({ label, groups, data }: ComparisonTableProps) {
  return (
    <table className={data ? 'table table--data' : 'table'} role="table" aria-label={label}>
      <thead role="rowgroup" className="table__head">
        <tr role="row">
          <td role="cell" className="table__corner" />
          {servers.map(({ id, name, version }) => (
            <th key={id} role="columnheader" scope="col" className={`table__server table__${id}`}>
              {name} <span className="table__version">{version}</span>
            </th>
          ))}
        </tr>
      </thead>
      {groups.map((group) => (
        <tbody key={group.id} role="rowgroup">
          {groups.length > 1 && (
            <tr role="row" className="table__group">
              <th role="rowheader" scope="rowgroup" colSpan={servers.length + 1}>
                {group.title}
              </th>
            </tr>
          )}
          {group.rows.map((row) => (
            <tr key={row.label} role="row" className="table__row">
              <th role="rowheader" scope="row" className="table__label">
                <RichText>{row.label}</RichText>
                {row.detail && (
                  <span className="cell__detail">
                    <RichText>{row.detail}</RichText>
                  </span>
                )}
              </th>
              {servers.map(({ id }) => (
                <td key={id} role="cell" className={`table__cell table__${id}`}>
                  <Cell {...row.cells[id]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  )
}

export function Comparison() {
  const [active, setActive] = useState<TabId>(comparisonTabs[0].id)

  return (
    <section id="comparison" className="section" aria-labelledby="comparison-title">
      <div className="container">
        <SectionHead
          id="comparison-title"
          eyebrow="Comparison"
          title="Next to the other browser MCP servers"
        >
          It complements Playwright MCP and chrome-devtools-mcp with JavaScript debugging on both
          browsers. These are all the rows of the project's benchmark, also the ones where another
          server does better.
        </SectionHead>
        <div className="split measured">
          <p className="measured__note">
            <CodeText>{measured.note}</CodeText>
          </p>
          <p>
            {measured.setup} <a href={measured.source}>Method and full tables</a>
          </p>
        </div>
        <div className="columns charts">
          {charts.map((chart) => (
            <Chart key={chart.title} {...chart} />
          ))}
        </div>
        <div className="comparison">
          <div className="comparison__controls">
            <TabList
              group="comparison"
              label="Comparison tables"
              tabs={tabs}
              active={active}
              onSelect={setActive}
            />
            <fieldset className="picker">
              <legend className="picker__legend">Compare {own.name} with</legend>
              <div className="picker__options">
                {others.map(({ id, name }, index) => (
                  <label key={id} className="picker__option">
                    <input
                      type="radio"
                      name="compare-with"
                      value={id}
                      defaultChecked={index === 0}
                      className="visually-hidden"
                    />
                    {shortName(name)}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          {comparisonTabs.map(({ id, label, groups }) => (
            <TabPanel key={id} group="comparison" id={id} active={active}>
              <ComparisonTable label={label} groups={groups} data={id !== 'capabilities'} />
            </TabPanel>
          ))}
        </div>
      </div>
    </section>
  )
}
