# browser-control-site Implementation Plan

## 1. Goal and Scope

Build one English-only static landing site for `browser-control-mcp` (MIT, stable, v1.19.2 on 2026-12-25 — native Rust MCP server controlling and debugging Chrome via CDP and Firefox via WebDriver BiDi + RDP). Repo: `raultov/browser-control-site` (public), hosted on Cloudflare Pages, modeled on `knot-site`. Canonical host: `https://browsercontrol.dev`. No contact form.

## 2. Domain and Infrastructure

`browsercontrol.dev` is registered at DonDominio and uses Cloudflare's nameservers, the same ones as `knot.kz` (checked on 2026-12-25). `.dev` is HSTS-preloaded, making HTTPS mandatory on apex and `www`.

- **Pages domains:** Add apex + `www` to the Pages project, with automatic TLS and a `www` → apex redirect rule. Both names still have proxied records that answer 521 (no server behind them): replace them then.
- **Email:** None, so no Resend. If the domain will never send mail, change the SPF record left by DonDominio to `v=spf1 -all`.
- **WebMCP:** Request a new Chrome Origin Trial token for `https://browsercontrol.dev`.

## 3. What to Reuse from `knot-site`

**Approach:** Copy `knot-site`'s skeleton into this repo, then rename and strip — independent repos stay simpler than a shared template package coupling two release pipelines.

| Reuse as-is | Adapt | Drop |
| --- | --- | --- |
| Vite 7, React 19, TS 5.5, pnpm 10, Node 22, ESLint 10, Prettier | `src/data/*`, `site.ts`, `src/icons/` for `browser-control-mcp` | Knot Server page, `languages.ts`, `serverFeatures.ts` |
| `package.json` scripts (`prebuild`, `audit:agentic`, `optimize-images`, `typecheck:functions`, `test`) | Origin allowlists (`_headers`, `functions/mcp.ts`); CSP `form-action 'none'` | Knot `tokenEfficiency.ts` (replace with comparison data) |
| `_headers` CSP/HSTS structure, `404.html`, `robots.txt` | Origin Trial token (`_headers`, `index.html`, `404.html`) | Knot logo, GIFs, screenshots, `og-image.png` |
| Build/sync/audit scripts (`generate-agent-assets`, `fetch-updates`, `sync-release-feed`, `release-feed`, `webmcp-budget`, `audit-agentic`, `generate-og-image`, `generate-favicon-ico`) | Single-repo release feed, workflow repos, package name/version, tests | Knot Origin Trial token, Resend domain/secrets, `KNOT_SITE_DISPATCH_TOKEN` |
| `src/toolcore/`, `src/webmcp/`, `functions/mcp.ts`, CI & release-feed workflows, `node --test` | — | Knot copy/links |
| — | `App.tsx`, `Header.tsx`, `functions/mcp.ts`, `generate-agent-assets.mjs`: remove their contact references | Contact form: `functions/api/contact.ts`, `Contact.tsx`/`.css`, `contactFormTool.ts`, `router.ts` (it only serves that page) |

## 4. Page Structure and Content Sources

| Section | Source |
| --- | --- |
| Hero + One-Prompt Install CTA | README intro & "One-Prompt Install" (`site.ts`, `install.ts`) |
| Features & tool groups | README "Tool groups" (31 default; opt-in `debug`, `storage`, `files`, `raw`, `perf`, `emulation`, `network`; link to README "Feature matrix") (`features.ts`) |
| Supported browsers | README "Supported browsers" (Chrome CDP; Firefox BiDi + RDP) (`features.ts`) |
| Comparison | README "Comparison..." tables vs Playwright MCP, `chrome-devtools-mcp`, Selenium MCP (`comparison.ts`) |
| Native binary & tokens | README "Advantages of a native Rust binary" (32 MB, 4 ms start, 15 MB idle; 5,130 tokens default, 6,757 with debugger) (`comparison.ts`) |
| Installation | README "Installation": OS tabs (macOS, Linux, Windows, Docker amd64, source), scoped `@raultov/browser-control-mcp` npm warning, One-Prompt Install, `CHROME_PATH`/`FIREFOX_PATH` (`install.ts`) |
| MCP client config | README "MCP client configuration" (universal JSON, `claude mcp add`, `--tool-groups debug`) (`install.ts`) |
| Security notes | README "Security notes" (opt-in cookies, hidden values, path roots, `--secrets`, header redaction, `unsafe` denied) (`security.ts`) |
| Updates & links | `updates.json` (Releases/CHANGELOG); GitHub (Issues for support), Discord, Glama |

**Dated comparison rule:** Metrics were **measured on 2026-12-20** (`browser-control-mcp` 1.13.0, `@playwright/mcp` 0.0.88, `chrome-devtools-mcp` 1.17.0, Selenium MCP 0.1.0, Chrome 158 headless Linux). Show *"Measured on 2026-12-20 with browser-control-mcp 1.13.0"* visibly and re-run `make compare` or re-sync from README whenever benchmarks are republished.

## 5. Agent-Facing Layer

- `generate-agent-assets.mjs` builds `public/llms.txt`, JSON-LD (`Organization` + `SoftwareApplication`), and `public/sitemap.xml`, alongside `public/robots.txt`.
- Share `src/toolcore/` between WebMCP (`src/webmcp/`) and stateless `POST /mcp` (`functions/mcp.ts`, 1,350-char budget).
- **Suggested tools:** `get-install-command` (WebMCP-only — mutates UI, omitted from `/mcp`); `get-client-config`, `get-latest-releases` (untrusted-content suffix), and `compare-with-alternatives` (dated metrics) — read-only in `src/toolcore/` and exposed at `/mcp`.
- Put the new origin's WebMCP Origin Trial token in `_headers`, `index.html`, `404.html`. Gate CI/launch with `webmcp-budget.mjs` and `pnpm run audit:agentic` (`--disable-extensions`).

## 6. Release Feed Automation

- Copy `update-release-feed.yml` for `raultov/browser-control-mcp` only (`repository_dispatch` `upstream-release`, `workflow_dispatch`, daily cron `17 6 * * *`).
- Adapt `fetch-updates.mjs` / `sync-release-feed.mjs` to one repo, skipping prereleases (tags with `-`, since `publish-prereleases = true` ships `rc` builds).
- Add a `notify-site` job to `browser-control-mcp`'s `release.yml` (needs `announce`, stable tags only): copy it from `raultov/knot`'s `release.yml` and change the target repo and the secret.
- Store a fine-grained PAT for `raultov/browser-control-site` (`Contents: Read and write`) as `BROWSER_CONTROL_SITE_DISPATCH_TOKEN` in `browser-control-mcp` (expires ≤365 days; cron covers gaps).
- Preserve `notify-site` across `cargo-dist` 0.32.0 regenerations (`allow-dirty = ["ci", "msi"]`, document in release guide).

## 7. Phases

**Phase 0 — Domain & accounts**
- [x] Cloudflare nameservers for `browsercontrol.dev`.
- [x] Public repo `raultov/browser-control-site`.
- [ ] After the first push: link Pages (apex, `www`, redirect); request Origin Trial token.
- *Done when:* Apex and `www` serve HTTPS with canonical redirect and token issued.

**Phase 1 — Scaffold**
- [ ] Copy `knot-site` skeleton, rename to `browser-control-site`, strip Knot assets/data/secrets and the contact form, add `ci.yml`.
- *Done when:* `pnpm lint`, `pnpm test`, `pnpm build`, and `pnpm typecheck:functions` pass.

**Phase 2 — Content**
- [ ] Author `src/data/*` and all sections from README; add the chosen logo and favicon.
- *Done when:* Sections render with dated benchmark note and zero CSP errors.

**Phase 3 — Agent layer**
- [ ] Build `toolcore`, `webmcp`, `functions/mcp.ts`, Origin Trial token, `llms.txt`, JSON-LD, `sitemap.xml`, golden snapshots.
- *Done when:* `webmcp-budget.mjs` passes and `POST /mcp` responds within budget.

**Phase 4 — Release feed**
- [ ] Configure `update-release-feed.yml` + scripts (stable tags only); add `notify-site` + `BROWSER_CONTROL_SITE_DISPATCH_TOKEN`; dry-run `workflow_dispatch`.
- *Done when:* Dispatch updates `updates.json`, bumps patch version, regenerates assets, and deploys.

**Phase 5 — Launch**
- [ ] Generate `og-image.png`; run Lighthouse + `audit:agentic`; submit sitemap in Search Console; in `browser-control-mcp`, set `homepage` in `Cargo.toml` (npm shows this one) and `package.json`, link the site from `README.md`, and set the GitHub repo's website field.
- *Done when:* Production audits pass and upstream links point to the live site.

## 8. Decisions (2026-12-25)

- **Canonical host:** Apex, `https://browsercontrol.dev`; `www` redirects to it.
- **Logo:** Own SVG. **Pending:** choose one of the proposals in `design/logo/`.
- **Demo GIFs:** Not in v1. Later, 1–2 short self-hosted GIFs (breakpoint pause; Chrome + Firefox parity).
- **Contact:** No form; GitHub Issues + Discord.
- **Repo:** Public, `raultov/browser-control-site`.

## 9. Risks

- **Stale benchmarks:** Hand-maintained (feed only syncs Releases/CHANGELOG), and already measured on 1.13.0 with 1.19.2 out; mitigate with visible date + refresh rule.
- **Origin Trial:** Per-origin token; Chrome's WebMCP trial may change or expire.
- **`cargo-dist` overwrites:** Regenerating `release.yml` can drop `notify-site`.
- **PAT expiry:** ≤365 days; daily cron bridges gaps.
- **Strict CSP (`'self'`):** Breaks external badges, widgets, fonts, or images unless self-hosted.
- **DNS cutover:** `.dev` HSTS preload exposes TLS/redirect gaps immediately.
- **Cloudflare Lighthouse quirks:** Edge JS Detections warns on deprecated APIs (dashboard toggle); extensions cause accessibility false positives (`--disable-extensions`).

## 10. Assumptions / To Verify (Not Verified)

- Cloudflare Pages apex + `www` onboarding for `browsercontrol.dev`.
- Current Chrome WebMCP Origin Trial availability for the new origin.
