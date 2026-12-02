# Notes

Architecture decision records, platform patterns, tool notes and engineering standards, published as a static site at <https://notes.szolotov.com> and a pre-production site at <https://stage.notes.szolotov.com> (a Preview of the same Worker, public and not indexed by search engines, deployed automatically from `main`).

The site is built with [Quartz](https://quartz.jzhao.xyz/) and served by a Cloudflare Worker. The Markdown is Obsidian-friendly (wikilinks, frontmatter, callouts), see [docs/obsidian.md](docs/obsidian.md).

## Repository layout

| Path                           | Contents                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `content/`                     | The notes: `adr/`, `patterns/`, `tools/`, `standards/`, `index.md`                                                                          |
| `quartz/`                      | Vendored Quartz engine (do not edit; see "Quartz" below)                                                                                    |
| `quartz.config.*`, `quartz.ts` | Site configuration and layout (our customisations)                                                                                          |
| `local-plugins/`               | Local Quartz plugins: top bar, to top, section row, metadata sheet, note index, start here, linked-from, content-start, sidenotes, callouts |
| `worker/`, `wrangler.jsonc`    | Cloudflare Worker (headers, robots) and its configuration                                                                                   |
| `scripts/`                     | Build helpers, `smoke-test.sh`, `update-quartz.sh`                                                                                          |
| `.github/`                     | Workflows, Dependabot, CODEOWNERS                                                                                                           |
| `docs/`                        | [deployment.md](docs/deployment.md), [obsidian.md](docs/obsidian.md)                                                                        |
| `docs/screenshots/`            | Screenshots shown in this README                                                                                                            |

## Local development

```sh
nvm use          # Node 22, from .nvmrc
npm ci
npm run dev      # live-reloading dev server
npm run build    # production build into public/ (also writes public/version.txt)
npm run preview  # serve public/ through the Worker locally (wrangler dev, port 8787)
```

`npm run preview:stage` previews the stage variant (`ENVIRONMENT=preview`: noindex headers, a crawlable `robots.txt` without a sitemap). `wrangler dev` presents requests with the route's host (`notes.szolotov.com`), so `npm run preview` shows the indexable production behaviour; add `--local-upstream localhost:8787` to see the non-canonical (noindex) behaviour. Only production on `notes.szolotov.com` is indexable.

Checks (the same ones that CI runs):

```sh
npm run check            # TypeScript
npm run check:links      # broken internal links (needs a build)
npm run check:notes      # note evidence metadata and the review queue
npm run format:check     # Prettier (npm run format to fix)
npm run test:scripts     # unit tests for scripts/ and the Worker's indexing policy
npm run deploy:dry-run   # wrangler deploy --dry-run (the single Worker `notes`)
```

Browser smoke tests (Playwright, Chromium and WebKit at desktop and phone sizes):

```sh
npm run build                                          # the tests run against public/
./node_modules/.bin/playwright install chromium webkit # once per Playwright version (Linux may need --with-deps)
npm run test:browser                                   # starts scripts/serve-built-site.mjs on 127.0.0.1:4173
npm run check:browser                                  # type-checks the specs
```

`scripts/serve-built-site.mjs` serves `public/` through the real Worker, so the tests see its headers, the pretty URLs (`/foo`, `/foo/`) and the 404 page, with `ENVIRONMENT=preview` and without the CSP's `upgrade-insecure-requests` (plain http). The four projects are `chromium-desktop`, `webkit-desktop`, `chromium-phone` and `webkit-phone`.

Also `npm run check:contrast`: WCAG AA contrast of the palette in both themes (CI runs it after the build; run it after changing a colour).

`npm run dev` skips `scripts/postprocess-build.mjs`, so the dev server has no self-hosted fonts and follows the system theme. Use `npm run build` and `npm run preview` to see the site as deployed.

Build-time variables: `NOTES_BASE_URL` (default `notes.szolotov.com`), `NOTES_VERSION` (`X.Y.Z`, `main` or `stage`), `NOTES_SHA`.

## Writing notes

Keep notes short and link generously. Put a note in the section it belongs to (`content/adr`, `content/patterns`, `content/tools`, `content/standards`); the conventions, frontmatter and templates are described in `content/standards`. Use `[[wikilinks]]` for internal links and add tags in frontmatter.

Obsidian workflow: open `content/` as a vault, or publish selected notes with the Quartz Syncer plugin. Details and recommended settings: [docs/obsidian.md](docs/obsidian.md).

## Design

A calm sheet of paper on a desk, light by default, whatever the OS theme (a saved toggle choice wins). One centred 68rem sheet, the same on every page, sits on the desk as warm paper with rounded corners, a faint grain (an SVG `feTurbulence` noise tile as a data URI, so no image file; it uses the CSP's existing `img-src data:`) and a soft, diffuse shadow; rules are thin and light. The dark theme is the same page at night: a warm charcoal sheet with off-white ink and a salmon accent, never pure black or white.

Source Serif 4 sets the reading text and headings (400, 600 and italic; old-style numerals in prose, lining and tabular ones in tables and dates), Inter the interface (top bar, labels, chips, table of contents, metadata, table headers) and IBM Plex Mono the code. All are self-hosted: the woff2 files come from the `@fontsource` and `@fontsource-variable` devDependencies and are copied to `public/static/fonts/` by `scripts/postprocess-build.mjs`, so the Worker's CSP needs no extra origin. Inter is the variable font, so one file per subset covers every weight; a Latin page fetches about 48 KB of Inter plus the serif files it uses.

The structure:

- A sticky top bar in two rows: the wordmark, Browse, search and the theme toggle, and under them links to the ten sections (the current one highlighted), which scroll sideways when they do not fit, with the current one scrolled into view. On short landscape screens the bar scrolls away. Its background turns into a translucent, blurred band as the page scrolls and a thin line under it shows the reading progress, both CSS scroll-driven animations (older browsers just keep the band and no line). The **Browse** button opens the full tree (Quartz's Explorer) as a drawer from the right edge at every width; Escape, a click outside or a link closes it. The bar is the page frame's left sidebar, and `local-plugins/top-bar` supplies the wordmark and a small script for the drawer's focus handling (a closed drawer is inert; opening the search closes it), the current heading in the table of contents, the `main` landmark and a second scroll to a `#hash` once the layout has settled; `local-plugins/section-row` supplies the second row. "Skip to content" targets the page title (`local-plugins/content-start`) and works without JavaScript. `local-plugins/to-top` adds a round **To top** button in the bottom-right corner: it appears past half a screen of reading when you scroll back up, at the end of the page or while it has focus, and stays hidden while the Browse drawer or the search is open and in print.
- The home page has a short intro, **Start here** (four reader goals, each with a link to its section and a few notes that declare an evidence level; `local-plugins/start-here`, goals in `goals.json`), a card per section (description, note count, last update) and a link to **All notes**. The All notes page (`/all-notes`) is a table of every note grouped by section (number, title and file name, type, verified or modified date), which becomes a stack of cards on a phone. It is built from the notes' frontmatter by `local-plugins/note-index`, so a new note appears there without any edit to the home page. The old home anchors `#note-index-title` and `#note-index-<section>` still land on the All notes block and the section cards.
- Notes show a spec sheet under the title (`type`, evidence level, `decided`, `verified`, `reviewed` date, modified date, reading time; `local-plugins/note-meta`), tags as light chips, numbered `##` sections (01, 02, ...) that the sticky table of contents beside the sheet repeats, and sidenotes in the margin of the sheet from 1280px up. A note ends with "Linked from" (`local-plugins/linked-from`) and its local graph (`local-plugins/note-graph`, drawn with Canvas 2D), whose depth runs live from 1 to 5 or All and which has a Tags toggle.
- The full graph of all notes opens from the toolbar button or with Ctrl/Cmd+G on every page (`local-plugins/graph-launcher`): search, depth, tags and orphans toggles, and a legend of section colours that hides sections. Settings are remembered in this browser, and a list view is the text alternative.
- Printing gives plain paper: no bar, drawer, graph, graph dialog or "Linked from" list, external links with their address, sidenotes as footnotes.
- Motion is gentle and all of it is off under `prefers-reduced-motion`. Durations and easing curves are tokens at the top of `quartz/styles/custom.scss`; only opacity, transform, colours and shadows are animated. Pages fade in and rise a few pixels after a navigation (the top-bar script marks the moment, the CSS does the rest), the Browse drawer slides in on a spring-like curve, the section cards lift, the table of contents indicator slides, and toggling the theme cross-fades the colours (never on load).

All custom CSS is in `quartz/styles/custom.scss` and the colour keys are in `quartz.config.yaml`; `npm run check:contrast` checks both themes. The frontmatter fields are described in `content/standards/writing-notes.md`.

![Home page, light theme](docs/screenshots/home-desktop.png)

![A runbook, light theme](docs/screenshots/light-desktop.png)

![A runbook, dark theme](docs/screenshots/dark-desktop.png)

![The Browse drawer](docs/screenshots/drawer-desktop.png)

![A note on a phone](docs/screenshots/phone-light.png)

## Branch names

- `<type>/<kebab>`, where type is one of `feat`, `fix`, `docs`, `ci`, `chore`, `refactor`, `test`, `perf`, `build`: the normal flow below, through stage and Cut release.
- `text/<kebab>` (lower-case kebab): notes text only, that is `.md` files and raster images under `content/`. CI fails a `text/` pull request that changes anything else. Merged by the owner, it goes straight to production as the next patch tag, without stage and without Cut release ([Text releases](docs/deployment.md#text-releases-text-branches)).

Use a normal type for anything else, including `CHANGELOG.md` edits.

## Delivery flow

```mermaid
flowchart LR
    A[Work branch] --> B[PR into main]
    B -->|CI OK required, merge commit| C[Merge to main]
    C --> D[Deploy stage: automatic]
    D --> F[Cut release: tag vX.Y.Z]
    F -->|guard| G[Deploy production]
    C -->|text/ merge, content only| T[Text release: tag vX.Y.Z+1]
    T -->|guard| G
```

1. Branch `<type>/<kebab>` from `main` and open a pull request into `main`. CI must pass (`CI OK`); merge with a merge commit.
2. The merge deploys stage automatically: https://stage.notes.szolotov.com (public, noindex; about 8 to 9 minutes with the cold build, measured on 4-core runners (2026-10-20), slower on 2-core; `/version.txt` shows `stage+<sha>`) ([Stage Preview](docs/deployment.md#stage-preview)). Run workflow on `main` re-deploys it. Production traffic is untouched.
3. To release: update `CHANGELOG.md` (`[Unreleased]` to `[X.Y.Z] - date`) by pull request, then Actions, **Cut release**, **Run workflow** on `main`, enter the version as `X.Y.Z`. The workflow validates it, checks that CI passed and Deploy stage updated stage for that commit (the stage requirement is skipped only for the first release, while no vX.Y.Z tag exists), and that the version is higher than the latest tag, creates the tag and GitHub Release from the CHANGELOG section, and dispatches Deploy production on the tag.
4. Deploy production runs straight after Cut release. Its guard checks the tag, CI on main and that the owner (or the owner's Cut release run) started it. A smoke test runs against the Worker's workers.dev URL after the deploy; on failure the previous version is restored automatically.

5. Text only: a pull request from a `text/<kebab>` branch changes only notes under `content/` (CI enforces it). When the owner merges it, **Text release** waits for CI on the merge commit, requires that everything since the latest `vX.Y.Z` tag is notes under `content/`, creates the next patch tag and a GitHub Release that lists the changed notes, and dispatches Deploy production on the tag, with no stage gate and no Cut release. It refuses while `main` has unreleased code or configuration ("run Cut release first", which ships the text too), and it works only after a Cut release that contains this change. Versions created this way have no `CHANGELOG.md` section. Details and recovery: [Text releases](docs/deployment.md#text-releases-text-branches).

Production only ever deploys from a `vX.Y.Z` tag. Deploy workflows build in a job without secrets and deploy from a second job, because `npm run build` fetches and builds third-party Quartz plugins (pinned in `quartz.lock.json`, whose changes deserve review). Deploy builds are cold and take about 7 to 8 minutes measured on 4-core runners (2026-10-20), slower on 2-core; CI caches the plugins. Builds need access to github.com and npm. Details: [docs/deployment.md](docs/deployment.md#build-and-deploy-are-separate-jobs). Setup (repository secret `CLOUDFLARE_API_TOKEN` and repository variable, or secret, `CLOUDFLARE_ACCOUNT_ID`; variable preferred) is in [docs/deployment.md](docs/deployment.md); the expected repository settings are in [docs/deployment.md](docs/deployment.md#repository-settings). The repository is private on GitHub Free, so Actions minutes are metered; see [CI minutes](docs/deployment.md#ci-minutes).

## Rolling back

- Re-deploy an older release: Actions, **Deploy production**, Run workflow with an older **tag** selected as the ref. This rebuilds and deploys that tag.
- Fast path: `npx wrangler rollback <version-id> --message "reason"` (list ids with `npx wrangler deployments list`). Production only: stage is a Preview and has no rollback, so merge a fix into `main` (stage redeploys). See [docs/deployment.md](docs/deployment.md#rollback).

## Quartz

The Quartz engine is vendored (no upstream history). The pinned release is recorded in `QUARTZ_VERSION` (tag, commit, upstream URL). To upgrade:

```sh
scripts/update-quartz.sh <tag>   # re-imports the engine and updates QUARTZ_VERSION
npm install && npm run build && npm run check
```

Then open a pull request. Dependabot does not manage the vendored engine. Customise through the configuration and layout files rather than editing `quartz/`. The one local patch (`quartz/cli/plugin-git-handlers.js` exits non-zero when a plugin fails to restore or build) is overwritten by the script: re-apply it from the git history if the script's final message says it is gone. Quartz is MIT licensed; its license text is kept in `LICENSE-QUARTZ`.

## License

Apache-2.0, see [LICENSE](LICENSE). Quartz (vendored) is MIT, see [LICENSE-QUARTZ](LICENSE-QUARTZ).
