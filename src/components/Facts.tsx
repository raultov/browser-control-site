import { findRow, measured } from '@/data/comparison'
import { defaultToolCount, optInToolCount } from '@/data/tools'

const own = (label: string) => findRow(label).cells.browserControl.text!

const facts = [
  { value: '2 browsers', label: 'Chrome and Firefox, with the same tools' },
  {
    value: `${defaultToolCount} tools`,
    label: `by default, ${defaultToolCount + optInToolCount} with every group on`,
  },
  { value: own('Start, until it answers MCP `initialize`'), label: 'to start' },
  { value: own('Memory of the server, idle'), label: 'of memory while idle' },
  { value: 'No Node.js', label: 'needed to run it: one native binary' },
]

export function Facts() {
  return (
    <section className="facts" aria-label="Key figures">
      <div className="container">
        <dl className="facts__list">
          {facts.map(({ value, label }) => (
            <div key={value} className="facts__item">
              <dt className="facts__label">{label}</dt>
              <dd className="facts__value">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="facts__note">
          Start time and memory: {measured.note.replace('Measured', 'measured')}.
        </p>
      </div>
    </section>
  )
}
