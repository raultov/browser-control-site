import { useState, useSyncExternalStore } from 'react'
import { browserIds, clientConfig, clients, type BrowserId, type ClientId } from '@/data/clients'
import { browserDiscovery, npmNameWarning, onePromptInstall, platforms } from '@/data/install'
import { installStore } from '@/state/installStore'
import { CodeBlock } from './ui/CodeBlock'
import { CodeText } from './ui/CodeText'
import { CopyButton } from './ui/CopyButton'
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
          Paste one prompt into Claude Code, opencode, Codex or any agent that can run commands. It
          installs the binary, adds the server to the clients it finds, and tells you what it did.
        </p>
      </div>
      <CopyButton text={onePromptInstall} label="Copy the install prompt" className="copy--primary">
        Copy the install prompt
      </CopyButton>
      <details className="prompt__details">
        <summary>Read it first</summary>
        <pre className="prompt__code">
          <CodeText>{onePromptInstall}</CodeText>
        </pre>
      </details>
    </div>
  )
}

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
      {platforms.map(({ id, intro, methods }) => (
        <TabPanel key={id} group="platform" id={id} active={active} className="install__panel">
          {intro && <p className="install__intro">{intro}</p>}
          <ul>
            {methods.map(({ id, title, note, snippets, link }) => (
              <li key={id} className="split">
                <div>
                  <h4 className="split__title">{title}</h4>
                  <p>
                    <RichText>{note}</RichText>
                  </p>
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
        </TabPanel>
      ))}
      <div className="split">
        <h4 className="split__title">Mind the npm name</h4>
        <p>
          <RichText>{npmNameWarning}</RichText>
        </p>
      </div>
      <div className="split">
        <h4 className="split__title">Bring your own browser</h4>
        <ul className="split__body">
          {browserDiscovery.map((note) => (
            <li key={note}>
              <RichText>{note}</RichText>
            </li>
          ))}
        </ul>
      </div>
    </>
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
      {clients.map(({ id, target }) => (
        <TabPanel key={id} group="client" id={id} active={active}>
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
          Install the server, then tell your AI client to start it. The server opens the browser
          when the agent needs it.
        </SectionHead>
        <OnePrompt />
        <h3 id="install-server" className="install__step">
          <span className="install__number">1</span> Install the server
        </h3>
        <Platforms />
        <h3 className="install__step">
          <span className="install__number">2</span> Add it to your AI client
        </h3>
        <ClientConfig />
        <p className="note">
          Restart the client afterwards. One server can also open the other browser itself, when the
          agent asks for it.
        </p>
      </div>
    </section>
  )
}
