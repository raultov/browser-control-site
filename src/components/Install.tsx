import { useState, useSyncExternalStore } from 'react'
import { browserIds, clientConfig, clients, type BrowserId, type ClientId } from '@/data/clients'
import { browserDiscovery, installMethods, onePromptInstall, platforms } from '@/data/install'
import { installStore } from '@/state/installStore'
import { CodeBlock } from './ui/CodeBlock'
import { CodeText } from './ui/CodeText'
import { CopyButton } from './ui/CopyButton'
import { Disclosure } from './ui/Disclosure'
import { RichText } from './ui/RichText'
import { SectionHead } from './ui/SectionHead'
import { TabList, TabPanel } from './ui/Tabs'

const browserNames: Record<BrowserId, string> = { chrome: 'Chrome', firefox: 'Firefox' }

function OnePrompt() {
  return (
    <div className="prompt">
      <div className="prompt__text">
        <h3 className="prompt__title">Let your agent do it</h3>
        <p>
          Paste one prompt into any agent that can run commands. It installs the server and adds it
          to the AI clients it finds.
        </p>
      </div>
      <CopyButton text={onePromptInstall} label="Copy the install prompt" className="copy--primary">
        Copy the install prompt
      </CopyButton>
      <Disclosure small label="Read the prompt">
        <pre className="prompt__code">
          <CodeText>{onePromptInstall}</CodeText>
        </pre>
      </Disclosure>
    </div>
  )
}

/** One command per system: its first method. The others are in the list below. */
function Platforms() {
  const active = useSyncExternalStore(
    installStore.subscribe,
    installStore.getSnapshot,
    installStore.getServerSnapshot,
  )
  return (
    <>
      <TabList
        group="platform"
        label="Operating system"
        tabs={platforms}
        active={active}
        onSelect={installStore.select}
      />
      {platforms.map(({ id, label, intro, methods }) => {
        const [{ title, note, warning, snippets }] = methods
        const only = methods.length === 1
        return (
          <TabPanel
            key={id}
            group="platform"
            id={id}
            active={active}
            name={label}
            className="install__panel"
          >
            {only ? (
              snippets.map((snippet) => <CodeBlock key={snippet.label} {...snippet} />)
            ) : (
              <CodeBlock label={title} code={snippets[0].code} />
            )}
            {[only && note, intro, warning].map(
              (text) =>
                text && (
                  <p key={text} className="install__note">
                    <RichText>{text}</RichText>
                  </p>
                ),
            )}
          </TabPanel>
        )
      })}
    </>
  )
}

/** Everything that installs the binary. `get-install-command` opens it too. */
function MoreMethods() {
  return (
    <Disclosure
      id="install-methods"
      label="More ways to install"
      hint="npm, Homebrew, scripts, MSI, Cargo or an archive"
    >
      <ul>
        {installMethods.map(({ id, title, notes, warning, snippets, link }) => (
          <li key={id} id={`install-method-${id}`} className="split">
            <div>
              <h4 className="split__title">{title}</h4>
              <dl className="systems">
                {notes.map(({ note, systems }) => (
                  <div key={note}>
                    <dt>{systems.join(', ')}</dt>
                    <dd>
                      <RichText>{note}</RichText>
                    </dd>
                  </div>
                ))}
              </dl>
              {warning && (
                <p className="systems__warning">
                  <RichText>{warning}</RichText>
                </p>
              )}
            </div>
            <div className="split__body">
              {snippets.map((snippet) => (
                <CodeBlock key={snippet.label} {...snippet} showLabel={snippets.length > 1} />
              ))}
              {link && (
                <p>
                  <a href={link.href}>{link.label}</a>
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Disclosure>
  )
}

function OwnBrowser() {
  return (
    <Disclosure label="Bring your own browser" hint="How it finds Chrome and Firefox">
      <ul className="more__text more__list">
        <li>
          The server opens the browser when the agent needs it. It can also open the other one, when
          the agent asks for it.
        </li>
        {browserDiscovery.map((note) => (
          <li key={note}>
            <RichText>{note}</RichText>
          </li>
        ))}
      </ul>
    </Disclosure>
  )
}

function ClientConfig() {
  const [active, setActive] = useState<ClientId>(clients[0].id)
  const [debug, setDebug] = useState(true)
  const [browser, setBrowser] = useState<BrowserId>('chrome')
  return (
    <>
      <div className="options">
        <TabList
          group="client"
          label="AI client"
          tabs={clients}
          active={active}
          onSelect={setActive}
        />
        <div className="options__toggles">
          <label className="toggle">
            <input
              type="checkbox"
              checked={debug}
              onChange={(event) => setDebug(event.target.checked)}
            />
            JavaScript debugger tools
          </label>
          <fieldset className="radios">
            <legend className="radios__legend">Browser</legend>
            {browserIds.map((id) => (
              <label key={id} className="toggle">
                <input
                  type="radio"
                  name="browser"
                  checked={browser === id}
                  onChange={() => setBrowser(id)}
                />
                {browserNames[id]}
              </label>
            ))}
          </fieldset>
        </div>
      </div>
      {clients.map(({ id, label, target }) => (
        <TabPanel key={id} group="client" id={id} active={active} name={label}>
          <CodeBlock label={target} code={clientConfig(id, { debug, browser })} />
        </TabPanel>
      ))}
    </>
  )
}

export function Install() {
  return (
    <section id="install" className="section" aria-labelledby="install-title">
      <div className="container">
        <SectionHead id="install-title" eyebrow="Install" title="One binary, two steps">
          Install the server, then tell your AI client to start it.
        </SectionHead>
        <OnePrompt />
        <h3 id="install-server" className="install__step">
          <span className="install__number">1</span> Install the server
        </h3>
        <Platforms />
        <MoreMethods />
        <OwnBrowser />
        <h3 className="install__step">
          <span className="install__number">2</span> Add it to your AI client
        </h3>
        <ClientConfig />
        <p className="note">Restart the client afterwards.</p>
      </div>
    </section>
  )
}
