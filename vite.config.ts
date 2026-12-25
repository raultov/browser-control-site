import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { headersFor, parseHeaders } from './scripts/pages-headers.mjs'
import { headTags } from './src/seo/head'

/** JSON-LD and the Origin Trial token, from the same data as the page. */
function seoHead(): Plugin {
  return {
    name: 'seo-head',
    transformIndexHtml: (_, { path }) => (path === '/index.html' ? headTags() : []),
  }
}

/** `vite preview` answers with the headers of `public/_headers`, CSP included. */
function pagesHeaders(): Plugin {
  return {
    name: 'pages-headers',
    configurePreviewServer(server) {
      const rules = parseHeaders(readFileSync(resolve(__dirname, 'public/_headers'), 'utf-8'))
      server.middlewares.use((req, res, next) => {
        const path = new URL(req.url ?? '/', 'http://localhost').pathname
        const headers = headersFor(rules, path)
        // Vite sets its own Cache-Control later; the rules must have the last word.
        const writeHead = res.writeHead.bind(res)
        res.writeHead = ((...args: Parameters<typeof writeHead>) => {
          for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
          return writeHead(...args)
        }) as typeof res.writeHead
        next()
      })
    },
  }
}

export default defineConfig({
  // Two pages, and any other path is a 404, as on Cloudflare Pages.
  appType: 'mpa',
  plugins: [react(), seoHead(), pagesHeaders()],
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  build: {
    // The CSP allows no data: URLs, so nothing may be inlined as one.
    assetsInlineLimit: 0,
    rollupOptions: { input: ['index.html', '404.html'] },
  },
})
