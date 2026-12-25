import { onePromptInstall } from '@/data/install'
import { latestRelease } from '@/data/releases'
import { sessionSteps, sessionUrl, sessionVersion } from '@/data/session'
import { site } from '@/data/site'
import { CopyButton } from './ui/CopyButton'
import { Editor, ToolCall } from './ui/Editor'

/** The logo at full size: its browser window, with a real session inside. */
function SessionWindow() {
  const shown = sessionSteps.filter(({ id }) => id === 'trigger' || id === 'look')
  return (
    <figure className="window">
      <div className="window__frame">
        <p className="window__bar">
          <span className="window__buttons" aria-hidden="true" />
          {sessionUrl}
        </p>
        <Editor {...shown[0].view} />
        {shown.map((step) => (
          <ToolCall key={step.id} {...step} />
        ))}
        <svg className="window__cursor" viewBox="55 77 53 52" aria-hidden="true">
          <path d="M62 84 79 122 86.3 107.5 101 100Z" />
        </svg>
      </div>
      <figcaption className="window__caption">
        From a real session with version {sessionVersion}. <a href="#debugger">Step through it</a>
      </figcaption>
    </figure>
  )
}

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__text">
          <p className="hero__release">
            <a href="#releases">
              Version {latestRelease.version}, {latestRelease.date}
            </a>
          </p>
          <h1 id="hero-title" className="hero__title">
            Let your AI agent control and debug real browsers
          </h1>
          <p className="hero__lead">
            {site.product} is an MCP server for Chrome and Firefox. Your agent opens pages, clicks,
            types and reads what happened. When the code is wrong, it sets a breakpoint, looks at
            the variables and steps through it.
          </p>
          <div className="hero__actions">
            <CopyButton
              text={onePromptInstall}
              label="Copy the install prompt"
              className="copy--primary"
            >
              Copy the install prompt
            </CopyButton>
            <a className="button" href="#install">
              Install it yourself
            </a>
          </div>
          <p className="hero__hint">
            Paste the prompt into your agent: it installs the server and adds it to your AI clients.
            Free, MIT license. <a href={site.repo}>Source on GitHub</a>
          </p>
        </div>
        <SessionWindow />
      </div>
    </section>
  )
}
