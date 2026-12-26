# browser-control-site

The landing page of [browser-control-mcp](https://github.com/raultov/browser-control-mcp): <https://browsercontrol.dev>.

A static page: Vite renders the React tree to HTML at build time, the browser hydrates it, and Cloudflare Pages serves it. It makes no third-party requests and sets no cookies.

## Develop

Needs Node.js 22.18 or later and pnpm 10.

```bash
pnpm install
pnpm dev
```

| Command                       | What it does                                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm build`                  | Updates the release feed, `llms.txt` and `sitemap.xml`, checks the agent tools, and builds `dist/`   |
| `pnpm preview`                | Serves `dist/` on port 4173 with the headers of production, CSP included                             |
| `pnpm lint`                   | ESLint and Prettier                                                                                  |
| `pnpm test`                   | Unit tests (`node --test`)                                                                           |
| `pnpm typecheck:functions`    | Type-checks `functions/`                                                                             |
| `pnpm audit:webmcp`           | Size limits of the agent tools, and their outputs against `scripts/webmcp-golden.json`               |
| `pnpm audit:agentic [url]`    | Lighthouse's agentic audits, and whether Chrome sees every WebMCP tool. Needs Chrome                 |
| `pnpm audit:lighthouse [url]` | Lighthouse on mobile and desktop. Fails under 95 in performance or 98 in the rest, or on a CSP error |
| `pnpm generate-images`        | Renders `favicon.ico`, `apple-touch-icon.png` and `og-image.png` from their SVG sources              |

The two Lighthouse audits use the local build unless you give them a URL.

## Where things are

- `src/data/`: every fact and text that is used more than once. The page, `llms.txt`, the JSON-LD and the agent tools read the same files.
- `src/components/` and `src/styles/`: one file per section, and the shared parts in `ui/`, `ui.css` and `disclosure.css`.
- `src/toolcore/`: the read-only tools for agents. `src/webmcp/` offers them to a browser agent in the page, and `functions/mcp.ts` to any MCP client at `POST /mcp`.
- `public/_headers`: the CSP and the other response headers.
- `brand/`: sources of images that are not served.

## Change the content

- **Texts and commands:** edit `src/data/`, run `pnpm build` and commit the `llms.txt` and `sitemap.xml` it writes. When the output of an agent tool should change, run `pnpm audit:webmcp --update` and review the diff.
- **Release notes:** never by hand. See below.
- **Closed by default:** a section shows what a visitor scans in seconds. The rest goes in a `Disclosure`, a native `<details>`, so its text is still in the HTML. Never put one inside another or inside a tab: everything is one click away, and the build fails if it is two.
- **Benchmarks:** they are dated measurements and nothing updates them. After a new `make compare` in browser-control-mcp, copy the tables of its README to `src/data/comparison.ts` and change `measured` and `servers` there. The date is also in the tests, on purpose.
- **Nothing inline:** the CSP allows only files of this origin, so no `style=""`, no inline `<script>` or `<style>`, no `data:` URLs and no external badges, fonts or widgets.

## Release feed

`.github/workflows/update-release-feed.yml` updates `src/data/updates.json` from the CHANGELOG and the GitHub releases of browser-control-mcp, bumps the version of this package and commits to `master`. Release candidates are left out. It runs once a day, by hand, or when browser-control-mcp says it has a release.

For that last one, the release workflow of browser-control-mcp runs its `notify-site.yml` after each stable release. It needs a fine-grained token for `raultov/browser-control-site` with _Contents: read and write_, saved in browser-control-mcp as the secret `BROWSER_CONTROL_SITE_DISPATCH_TOKEN`. GitHub creates such a token with or without an expiry date. Once it expires, that job fails and the daily run covers for it until there is a new one.

To try a token, send a release again. The site already has it, so nothing changes:

```bash
gh workflow run notify-site.yml -R raultov/browser-control-mcp -f tag=v1.19.2
```

## Deploy

Cloudflare Pages builds every push to `master`:

| Setting          | Value                                      |
| ---------------- | ------------------------------------------ |
| Build command    | `pnpm build`                               |
| Output directory | `dist`                                     |
| Node.js          | 22, from `.nvmrc`                          |
| Domains          | `browsercontrol.dev`, and `www` redirected |

Keep these Cloudflare features off for the domain: JavaScript Detections, Rocket Loader, Email Address Obfuscation and the automatic Web Analytics script. They add scripts to the page that the CSP blocks, and the console fills with errors.

The WebMCP Origin Trial token, `webMcpOriginTrialToken` in `src/data/site.ts`, expires on 2027-05-25. Without a valid one, only a Chrome started with the WebMCP flags sees the tools of the page. Renew it at <https://developer.chrome.com/origintrials/> for `https://browsercontrol.dev`: one for `www` does not work.

After a deploy, run `pnpm audit:agentic https://browsercontrol.dev` and `pnpm audit:lighthouse https://browsercontrol.dev`.

## Pending

- [ ] **Benchmarks of 1.19.2.** The page shows those of 1.13.0, with their date.
- [ ] **Links from browser-control-mcp:** `homepage` in `Cargo.toml` (npm shows that one) and `package.json`, a link in its README, and the website field of the GitHub repository.
- [ ] **Search Console:** submit `https://browsercontrol.dev/sitemap.xml`.

## License

[MIT](LICENSE). JetBrains Mono, in `public/fonts/`, is under the [SIL Open Font License](public/fonts/OFL.txt).
