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
- `src/components/` and `src/styles/`: one file per section, and the shared parts in `ui/` and `ui.css`.
- `src/toolcore/`: the read-only tools for agents. `src/webmcp/` offers them to a browser agent in the page, and `functions/mcp.ts` to any MCP client at `POST /mcp`.
- `public/_headers`: the CSP and the other response headers.
- `brand/`: sources of images that are not served.

## Change the content

- **Texts and commands:** edit `src/data/`, run `pnpm build` and commit the `llms.txt` and `sitemap.xml` it writes. When the output of an agent tool should change, run `pnpm audit:webmcp --update` and review the diff.
- **Release notes:** never by hand. See below.
- **Benchmarks:** they are dated measurements and nothing updates them. After a new `make compare` in browser-control-mcp, copy the tables of its README to `src/data/comparison.ts` and change `measured` and `servers` there. The date is also in the tests, on purpose.
- **Nothing inline:** the CSP allows only files of this origin, so no `style=""`, no inline `<script>` or `<style>`, no `data:` URLs and no external badges, fonts or widgets.

## Release feed

`.github/workflows/update-release-feed.yml` updates `src/data/updates.json` from the CHANGELOG and the GitHub releases of browser-control-mcp, bumps the version of this package and commits to `master`. Release candidates are left out. It runs once a day, by hand, or when browser-control-mcp says it has a release.

For that last one, browser-control-mcp needs:

1. A fine-grained token for `raultov/browser-control-site` with _Contents: read and write_, saved in browser-control-mcp as the secret `BROWSER_CONTROL_SITE_DISPATCH_TOKEN`. It expires after a year at most; until it is renewed, the daily run covers for it.
2. This job at the end of its `.github/workflows/release.yml`. `allow-dirty = ["ci", "msi"]` keeps cargo-dist from removing it.

```yaml
# Hand-added (kept by allow-dirty = ["ci"]): tells browsercontrol.dev about a stable release.
notify-site:
  needs:
    - announce
  if: ${{ always() && needs.announce.result == 'success' && startsWith(github.ref, 'refs/tags/') && !contains(github.ref_name, '-') }}
  runs-on: ubuntu-latest
  permissions: {}
  steps:
    - name: Send upstream-release to raultov/browser-control-site
      env:
        GH_TOKEN: ${{ secrets.BROWSER_CONTROL_SITE_DISPATCH_TOKEN }}
        TAG: ${{ github.ref_name }}
      run: |
        if [ -z "$GH_TOKEN" ]; then
          echo "::error::BROWSER_CONTROL_SITE_DISPATCH_TOKEN is not set; the site will find this release on its daily run"
          exit 1
        fi
        gh api repos/raultov/browser-control-site/dispatches \
          -f event_type=upstream-release \
          -f "client_payload[version]=${TAG#v}"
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

After a deploy, run `pnpm audit:agentic https://browsercontrol.dev` and `pnpm audit:lighthouse https://browsercontrol.dev`.

## Pending

- [ ] **WebMCP Origin Trial token.** Until then only a Chrome started with the WebMCP flags sees the tools of the page. Request it for `https://browsercontrol.dev` at <https://developer.chrome.com/origintrials/> and paste it into `webMcpOriginTrialToken` in `src/data/site.ts`.
- [ ] **The `notify-site` job and its token**, as above.
- [ ] **Benchmarks of 1.19.2.** The page shows those of 1.13.0, with their date.
- [ ] **Links from browser-control-mcp:** `homepage` in `Cargo.toml` (npm shows that one) and `package.json`, a link in its README, and the website field of the GitHub repository.
- [ ] **Search Console:** submit `https://browsercontrol.dev/sitemap.xml`.

## License

[MIT](LICENSE). JetBrains Mono, in `public/fonts/`, is under the [SIL Open Font License](public/fonts/OFL.txt).
