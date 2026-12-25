import { useEffect } from 'react'
import { Community } from './components/Community'
import { Comparison } from './components/Comparison'
import { Debugger } from './components/Debugger'
import { Facts } from './components/Facts'
import { Features } from './components/Features'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Install } from './components/Install'
import { Releases } from './components/Releases'
import { Security } from './components/Security'
import { Tools } from './components/Tools'
import { IconSprite } from './components/ui/Icon'
import { registerWebMcpTools } from './webmcp/register'

export function App() {
  useEffect(() => {
    const controller = new AbortController()
    registerWebMcpTools(controller.signal)
    return () => controller.abort()
  }, [])

  return (
    <>
      <IconSprite />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Facts />
        <Debugger />
        <Features />
        <Tools />
        <Comparison />
        <Install />
        <Security />
        <Releases />
        <Community />
      </main>
      <Footer />
    </>
  )
}
