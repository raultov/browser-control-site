# browser-control-site Implementation Plan

## 1. Goal and Scope

Build one English-only static landing site for `browser-control-mcp` (MIT, stable, v1.19.2 on 2026-12-25: native Rust MCP server controlling and debugging Chrome via CDP and Firefox via WebDriver BiDi + RDP). Repo: `raultov/browser-control-site` (public), hosted on Cloudflare Pages. Canonical host: `https://browsercontrol.dev`. No contact form.

**Status (2026-12-25):** phases 1 to 3 are done, and so are the files of this repo for phase 4. What is left needs an account or another repo: see section 7.

## 2. Domain and Infrastructure

`browsercontrol.dev` is registered at DonDominio and uses Cloudflare's nameservers. `.dev` is HSTS-preloaded, making HTTPS mandatory on apex and `www`.

- **Pages domains:** Apex linked to the Pages project, `www` → apex with a 301 that keeps the path.
- **Email:** None. If the domain will never send mail, change the SPF record left by DonDominio to `v=spf1 -all`.
- **WebMCP:** Request a new Chrome Origin Trial token for `https://browsercontrol.dev`.

## 3. Architecture

- **Build:** Vite 7, React 19, TypeScript, pnpm 10, Node 22. The React tree is rendered to HTML at build time and hydrated, so the page has its content without JavaScript.
- **One source of facts:** `src/data/*` feeds the page, `llms.txt`, the JSON-LD and the agent tools.
- **Strict CSP:** this origin only and nothing inline. `vite preview` sends the same headers as production, so local audits catch a violation.

## 4. Page Structure and Content Sources

| Section                         | Source                                                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hero + One-Prompt Install CTA   | README intro & "One-Prompt Install" (`site.ts`, `install.ts`)                                                                                                                  |
| Key figures                     | README "Advantages of a native Rust binary" (4 ms start, 15 MB idle) (`comparison.ts`, `tools.ts`)                                                                             |
| Debugger walkthrough            | A real session recorded with 1.19.2 (`session.ts`)                                                                                                                             |
| Features                        | README "Feature matrix" (`features.ts`)                                                                                                                                        |
| Tool groups, supported browsers | README "Tool groups" (31 default, 60 in total) and "Supported browsers" (`tools.ts`)                                                                                           |
| Comparison                      | README "Comparison..." tables vs Playwright MCP, `chrome-devtools-mcp`, Selenium MCP, all rows (`comparison.ts`)                                                               |
| Installation, MCP client config | README "Installation" (macOS, Linux, Windows, Docker amd64, source; scoped `@raultov/browser-control-mcp` warning) and "MCP client configuration" (`install.ts`, `clients.ts`) |
| Security notes                  | README "Security notes" and "Limitations" (`security.ts`)                                                                                                                      |
| Releases & links                | `updates.json` (Releases/CHANGELOG); GitHub (Issues for support), Discord, Glama                                                                                               |

**Dated comparison rule:** Metrics were **measured on 2026-12-20** (`browser-control-mcp` 1.13.0, `@playwright/mcp` 0.0.88, `chrome-devtools-mcp` 1.17.0, Selenium MCP 0.1.0, Chrome 158 headless Linux). Show _"Measured on 2026-12-20 with browser-control-mcp 1.13.0"_ visibly and re-run `make compare` or re-sync from README whenever benchmarks are republished.

## 5. Agent-Facing Layer

- `generate-agent-assets.mjs` builds `public/llms.txt` and `public/sitemap.xml`; the JSON-LD (`Organization` + `SoftwareApplication`) is injected by `vite.config.ts` from the same data.
- `src/toolcore/` is shared between WebMCP (`src/webmcp/`) and stateless `POST /mcp` (`functions/mcp.ts`), with a budget of 1,350 characters per answer.
- **Tools:** `get-install-command` (WebMCP only: it selects a tab of the page); `get-client-config`, `get-latest-releases` (its description marks the content as data) and `compare-with-alternatives` (dated metrics), read-only and also at `/mcp`.
- `webmcp-budget.mjs` runs before every build, and CI runs `pnpm run audit:agentic` (`--disable-extensions`).

## 6. Release Feed Automation

- `update-release-feed.yml` follows `raultov/browser-control-mcp` (`repository_dispatch` `upstream-release`, `workflow_dispatch`, daily cron `17 6 * * *`), skipping release candidates.
- **Pending in `browser-control-mcp`:** the `notify-site` job (needs `announce`, stable tags only) and a fine-grained PAT for `raultov/browser-control-site` (`Contents: Read and write`) as `BROWSER_CONTROL_SITE_DISPATCH_TOKEN` (expires ≤365 days; cron covers gaps). The job is in this repo's README.
- Preserve `notify-site` across `cargo-dist` 0.32.0 regenerations (`allow-dirty = ["ci", "msi"]`, document in release guide).

## 7. Phases

**Phase 0: Domain & accounts**

- [x] Cloudflare nameservers for `browsercontrol.dev`.
- [x] Public repo `raultov/browser-control-site`.
- [x] Pages linked to `master` (apex, `www` redirect).
- [ ] Request the Origin Trial token and paste it into `src/data/site.ts`.

**Phase 1: Scaffold**

- [x] Skeleton, `ci.yml`, no contact form.

**Phase 2: Content**

- [x] `src/data/*` and all sections from README; logo and favicon.

**Phase 3: Agent layer**

- [x] `toolcore`, `webmcp`, `functions/mcp.ts`, `llms.txt`, JSON-LD, `sitemap.xml`, golden snapshots.

**Phase 4: Release feed**

- [x] `update-release-feed.yml` + scripts (stable tags only).
- [ ] In `browser-control-mcp`: `notify-site` + `BROWSER_CONTROL_SITE_DISPATCH_TOKEN`.

**Phase 5: Launch**

- [x] `og-image.png`; Lighthouse + `audit:agentic`.
- [ ] Submit the sitemap in Search Console.
- [ ] In `browser-control-mcp`, set `homepage` in `Cargo.toml` (npm shows this one) and `package.json`, link the site from `README.md`, and set the GitHub repo's website field.
- [ ] `make compare` with 1.19.2 or later, and copy the new figures to `src/data/comparison.ts`.

## 8. Decisions (2026-12-25)

- **Canonical host:** Apex, `https://browsercontrol.dev`; `www` redirects to it.
- **Logo:** Own SVG, a browser window whose cursor is on a red breakpoint, redrawn on the pixel grid for the favicon.
- **Look:** Black, white and greys. Red only on the main button and the breakpoint.
- **Demo GIFs:** Not in v1. Later, 1–2 short self-hosted GIFs (breakpoint pause; Chrome + Firefox parity).
- **Contact:** No form; GitHub Issues + Discord.
- **Repo:** Public, `raultov/browser-control-site`.

## 9. Risks

- **Stale benchmarks:** Hand-maintained (feed only syncs Releases/CHANGELOG), and already measured on 1.13.0 with 1.19.2 out; mitigate with visible date + refresh rule.
- **Origin Trial:** Per-origin token; Chrome's WebMCP trial may change or expire.
- **`cargo-dist` overwrites:** Regenerating `release.yml` can drop `notify-site`.
- **PAT expiry:** ≤365 days; daily cron bridges gaps.
- **Strict CSP (`'self'`):** Breaks external badges, widgets, fonts, or images unless self-hosted. Cloudflare features that inject scripts break it too: keep them off (README, "Deploy").
- **Lighthouse quirks:** Extensions cause accessibility false positives (`--disable-extensions`).
