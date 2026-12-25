import { useState } from 'react'
import { sessionFile, sessionSteps, sessionVersion } from '@/data/session'
import { Editor, ToolCall } from './ui/Editor'
import { Icon } from './ui/Icon'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'
import { TabList, TabPanel } from './ui/Tabs'

const tabs = sessionSteps.map(({ id, title }, index) => ({
  id,
  label: (
    <>
      <span className="steps__number">{index + 1}</span>
      <span className="steps__title">{title}</span>
    </>
  ),
}))

export function Debugger() {
  const [active, setActive] = useState(sessionSteps[0].id)
  const index = sessionSteps.findIndex((step) => step.id === active)
  const isLast = index === sessionSteps.length - 1
  const next = sessionSteps[isLast ? 0 : index + 1]

  return (
    <section id="debugger" className="section" aria-labelledby="debugger-title">
      <div className="container">
        <SectionHead
          id="debugger-title"
          eyebrow="Debugger"
          title="It pauses the page and looks inside"
        >
          A discount code turns the total of a cart into NaN. This is how an agent finds out why, in
          six calls. Chrome and Firefox take the same ones.
        </SectionHead>
        <div className="debugger">
          <TabList
            group="session"
            label="Steps of the session"
            tabs={tabs}
            active={active}
            onSelect={setActive}
            vertical
            className="steps"
          />
          <div className="debugger__screen">
            <div className="debugger__bar">
              <span className="debugger__file">{sessionFile}</span>
              <button
                type="button"
                className="button button--small"
                onClick={() => setActive(next.id)}
              >
                <Icon name="step" size={16} />
                {isLast ? 'Start again' : 'Next step'}
              </button>
            </div>
            <div className="debugger__panels">
              {sessionSteps.map((step) => (
                <TabPanel
                  key={step.id}
                  group="session"
                  id={step.id}
                  active={active}
                  className="debugger__panel"
                >
                  <Editor {...step.view} />
                  <div className="debugger__talk">
                    <h3 className="debugger__title">{step.title}</h3>
                    <p className="debugger__text">
                      <RichText>{step.text}</RichText>
                    </p>
                    <ToolCall {...step} />
                  </div>
                </TabPanel>
              ))}
            </div>
          </div>
        </div>
        <p className="note">
          Recorded with version {sessionVersion}. Replies are shortened, never changed. Lines count
          from 0, as in the replies.
        </p>
      </div>
    </section>
  )
}
