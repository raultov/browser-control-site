import { charts, comparisonTables, figure, measured, servers, serversAt } from '@/data/comparison'
import type { ComparisonCell, ComparisonGroup } from '@/data/types'
import { CodeText } from './ui/CodeText'
import { Disclosure } from './ui/Disclosure'
import { Icon } from './ui/Icon'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'

const [own] = servers

/** "Playwright MCP" -> "Playwright": it stands next to every value on a phone. */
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
 * The roles look redundant, but on a narrow screen the CSS stacks the cells,
 * and a `display` that is not a table's takes the native semantics away.
 */
interface ComparisonTableProps {
  label: string
  groups: readonly ComparisonGroup[]
  /** The version of browser-control-mcp the cells are about. */
  ownVersion: string
  /** The cells are figures, set in the monospaced font. */
  data: boolean
}

function ComparisonTable({ label, groups, ownVersion, data }: ComparisonTableProps) {
  return (
    <table className={data ? 'table table--data' : 'table'} role="table" aria-label={label}>
      <thead role="rowgroup" className="table__head">
        <tr role="row">
          <td role="cell" className="table__corner" />
          {serversAt(ownVersion).map(({ id, name, version }) => (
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
              {servers.map(({ id, name }) => (
                <td
                  key={id}
                  role="cell"
                  className={`table__cell table__${id}`}
                  data-server={shortName(name)}
                >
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
  return (
    <section id="comparison" className="section" aria-labelledby="comparison-title">
      <div className="container">
        <SectionHead
          id="comparison-title"
          eyebrow="Comparison"
          title="Next to the other browser MCP servers"
        >
          It complements them with JavaScript debugging on both browsers. Where another one does
          better, the tables say so.
        </SectionHead>
        <p className="measured">
          <CodeText>{measured.note}</CodeText>
        </p>
        <div className="columns charts">
          {charts.map((chart) => (
            <Chart key={chart.title} {...chart} />
          ))}
        </div>
        {comparisonTables.map(({ id, label, covers, groups, dated }) => (
          <Disclosure
            key={id}
            label={`${label} compared`}
            hint={`${groups.reduce((sum, { rows }) => sum + rows.length, 0)} rows: ${covers}`}
          >
            {dated !== measured && (
              <p className="measured">
                <CodeText>{dated.note}</CodeText>
              </p>
            )}
            <ComparisonTable
              label={label}
              groups={groups}
              ownVersion={dated.version}
              data={id !== 'capabilities'}
            />
          </Disclosure>
        ))}
        <Disclosure label="How it was measured" hint="The setup, and how tokens are counted">
          <p className="more__text">
            {measured.setup} These are all the rows of the benchmark, whoever does better.{' '}
            <a href={measured.source}>Method and full tables</a>
          </p>
        </Disclosure>
      </div>
    </section>
  )
}
