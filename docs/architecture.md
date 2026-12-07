# Architecture

How the workbench is built, where its data comes from, and how it ships.

## Stack

- **Next.js 16** (App Router) with **TypeScript**, built as a **static export** (`output: 'export'`)
  into `out/` and built and served by **Vercel**.
- **React 19** renders the board and the guide panel; a small imperative controller
  (`src/workbench/controller.ts`) drives everything that changes every frame.
- **Global CSS with tokens** (`app/globals.css`). Light tokens on `:root`; the dark theme overrides
  them under `data-theme="dark"` on `<html>`.
- **next/font** for Space Grotesk, Inter and IBM Plex Mono. **react-icons** for link icons.

## Structure

```
app/layout.tsx            fonts, metadata, and an inline script that applies a saved theme before paint
app/page.tsx              <Workbench />
app/globals.css           tokens + all styles
src/workbench/stops.ts    the tour (14 stops): cluster, camera rects, panel copy
src/workbench/Board.tsx   the board in board pixels; FRUNT_PARTS / MGK_PARTS data
src/workbench/parts.tsx   Frame, Title, Note, SlotBox, MacBook, IPhone, Browser, Tile, Shot, …
src/workbench/Skills.tsx  How I work's pipeline and stories (live skills.json + tests.json)
src/workbench/skills-data.ts  skills snapshots, types and text helpers (server-safe)
src/workbench/controller.ts  camera, rotation, focus, minimap, measurements, input
src/workbench/Workbench.tsx  React shell: top bar, guide panel, minimap, stage
src/workbench/products.ts the flagships' parts (tiles, chips, text version)
src/workbench/PhonePage.tsx the tour as one page on phones; elsewhere hidden text for screen readers and crawlers
src/seo/describe.ts       JSON-LD and /llms.txt from the page's own data
app/og/, app/llms.txt/    the share image's page; /llms.txt (static route handler)
src/workbench/apps.tsx    app statuses (appStatus, liveOn) and the AppRow component
src/data/                 github.json, skills.json, skill-tests.json and stores.json (generated);
                          apps.json (by hand)
scripts/fetch-github.mjs  refreshes the GitHub, skills and skill-tests snapshots
scripts/fetch-stores.mjs  checks which App Store and Google Play listings are live
public/work/              board images, the Apple frames and the app icons
```

## The board and the camera

The board (`.world`) is one absolutely positioned element, **4760 × 6850 board pixels**. Every
item on it is placed in board pixels. The camera is a single CSS transform on the board:
`translate3d(tx, ty, 0) scale(z)`.

**Scroll drives the camera.** The page has a tall spacer (`#track`) and the stage is fixed. Each
stop gets `HOLD` (0.6 of a screen) of scroll where the camera rests, then `TRAVEL` (1 screen) to
the next stop. `pose(scrollY)` returns the current stop and how far along the move is.

**Framing.** Each stop has a rect `r` (desktop) and optionally `m` (phones). `fit()` scales the
rect into the free area of the screen: right of the guide panel (and left of the minimap, when
it shows) on desktop, above the bottom sheet at 1024px and below (`SHEET_MAX`, kept in sync with
the CSS breakpoint). Moves ease in and out, interpolate zoom in log space, and pull back mid-flight
on long moves so the visitor can see where they're going.

**Smoothing.** The rendered camera eases toward the target each frame. While it moves, the board
gets `will-change: transform`; at rest it's removed so text re-rasterises sharp.

**Reduced motion.** Moves become cuts, laptops don't rotate, the "Matthew" cursor stays still.

## What happens at each stop

`select(i)` runs when the current stop changes:

- elements with `data-c` matching the stop's cluster get `.on`; everything else dims
  (`--dim`), except devices, which stay as supplied (only their screen content dims);
- the minimap highlights the cluster;
- a stop can `lock` a rotating MacBook to one screen (the frunt "sourced answers" stop locks the
  manager app to Ask frunt, which carries the annotation);
- React is told the new index (`onStop`) and re-renders the guide panel.

## Interaction

- **Click a frame** in another cluster to jump to its first stop.
- **Click a part** (a tile, a browser window, or a chip in the guide panel) to focus it: the
  camera fits that part's `data-focus` rect (`"x,y,w,h"`, or `"self"` for the element's own box)
  until the page scrolls on by more than 30px. Escape clears it.
- **Drag** (mouse only) to look around; the offset springs back on release.
- **Keys**: ← → move between stops.
- **Minimap**: cells come from the `.frame` elements; clicking one jumps to that cluster.
- **"You" tag** follows a mouse pointer over the board; hidden on touch devices.

## Rotating MacBooks

A `MacBook` with several slides rotates every 3.4s while its cluster is current, crossfading
over the previous slide (no flash of the screen behind). It pauses on hover and for 9s after a
dot is clicked. The label above it updates with the slide title.

## The hero's measurements

Everything in the hero is measured from the real type after fonts load: the name's width, the cap-height and baseline (a zero-size inline probe plus canvas
`measureText`), and the gap to the photo. The photo's top edge is placed on the cap-height line.
If the name is ever too wide, it's scaled so at least one column stays clear before the photo.

## Live data

- **Contribution graph**: `scripts/fetch-github.mjs` queries GitHub's GraphQL API
  (`contributionsCollection.contributionCalendar`) with `GITHUB_TOKEN` in CI or the `gh` CLI
  locally, and writes per-day counts only to `src/data/github.json`.
- **Skills**: `Skills.tsx` fetches the skills repo's `skills.json` and `tests.json` in the
  browser (one shared fetch, `useSkills`) and falls back to the committed snapshots. Adding a
  skill to the skills repo shows it here with no change to this repo; keep that contract.
  How I work has two columns, each sized so its own stop reads at about half size on a 1440px
  screen. Left, the pipeline: the five steps down the page, every skill a row under its `step`
  (two to a line), the Build step opening with the library row (install command, how many are
  tested). Right, the stories: up to three skills marked `featured` (1 to 3), each told as its
  `problem`, what it does and its `evidence` image (light and dark files; only the current
  look's loads), or its `flow` without one. With nothing featured, skills with evidence are told.
  Pieces that arrive with the live list join the current stop's state (a `MutationObserver` in
  `controller.ts`), so a new skill is never dimmed. The phone page and `/llms.txt` list the same
  skills from the snapshot, with why each exists, their test results and what each picture shows.
- **App statuses**: `scripts/fetch-stores.mjs` asks Apple's lookup API (by app id, UK store) and
  loads each Google Play listing (a 200 means it's public), then writes `src/data/stores.json`.
  `src/data/apps.json` holds the hand-written facts (names, icons, store ids, websites, and a
  minimum version where an old app still occupies the listing, as Liftio does for Lift).
  `appStatus()` in `apps.tsx` combines the two: an app is live if any listing is, and only live
  listings get a button. The CV's "Live on …" uses the same function, so the site and CV agree.
- **Product screens** are static files for now. `docs/screens-feed.md` specifies how the products
  will publish screens that update themselves.

## The CV

`src/data/cv.ts` holds the CV as typed data. `src/cv/CvSheet.tsx` renders it as an A4 sheet
(`src/cv/cv.css`), on the `/cv` page (`src/cv/CvPage.tsx`, Download PDF in its bar) and in the PDF.

**The public site has no CV** (Matthew, 27 Oct 2026: AI tools looking up frunt were reading it).
Every CV button is "Request CV", an email with the subject filled in (`CV_REQUEST` in
`stops.ts`), and Matthew replies with the PDF. Old `/#cv` links land on the Contact stop. `/cv`
is built only in `npm run dev`, on Vercel previews and with `CV_BUILD=1` (`SHOW_CV` in
`src/cv/flags.ts`); elsewhere it renders the 404, `noindex`. It's a server component, so the
CV's text is only ever in `/cv`'s own HTML, never in a script bundle. The search data and
`/llms.txt` describe Matthew with their own short line (`SUMMARY` in `src/seo/describe.ts`), not
the CV's profile.

The "Updated" date is when `cv.ts` last changed (`src/cv/updated.ts`, server-only), so it
tracks content changes, not daily rebuilds. It comes from `git log` when the full history is
there, and from GitHub's commits API when the clone is shallow (Vercel clones only recent
history, and `git log` in a shallow clone reports the wrong commit).

`scripts/build-cv.mjs` serves `out/`, opens `/cv/` in headless Chromium (Playwright) with print
styles, checks the content fits one A4 page, and prints `out/cv.pdf`. `npm run cv` builds the
site with `CV_BUILD=1` first; locally it also copies the PDF to `public/cv.pdf` (gitignored) so
the dev server can serve it. `npm run cv:private` with `CV_PHONE` set fills the hidden phone slot
and writes `private/Matthew_Kay_CV.pdf` instead: the copy to send, gitignored.

## Build and deploy

- `npm run dev` · `npm run build` (→ `out/`) · `npm run github` · `npm run stores` ·
  `npm run preview`
- **Vercel** (project `matthewkay-dev`) builds every push: `main` to production, other branches
  to preview URLs. `vercel.json` serves `out/` as a static site and runs two scripts:
  - `scripts/vercel-install.sh`: installs the system libraries headless Chrome needs on Vercel's
    Amazon Linux build image (`dnf`), then `npm ci` and Playwright's headless Chrome.
  - `scripts/vercel-build.sh`: `npm run github` → `npm run stores` (both allowed to fail; the
    committed snapshots are used) → `npm run build` → on previews only, `build-cv.mjs` (prints
    the CV and checks it fits one page; production has no CV) → `npm run og` (photographs
    `/og/` into `out/og.png`, the link-preview image) → `npm run readme` (photographs
    `/readme/<product>/` into the case-study README images, light and dark).
- `daily.yml` calls a Vercel deploy hook once a day, so the graph and statuses refresh without a
  push. `GITHUB_TOKEN` (a token with no extra permissions) is set on Vercel for the graph.
- **Domain**: `matthewkay.dev` on the Vercel project; Cloudflare DNS points at Vercel, DNS-only,
  and Vercel issues the certificate. `.dev` only works over HTTPS. The repo is
  `MattKay02/matthewkay.dev` (renamed 6 Oct 2026); old `mattkay02.github.io` links are redirected
  by a separate repo, `MattKay02/MattKay02.github.io`, which sends each path to matthewkay.dev.
- `ci.yml` builds every pull request into `main` (with `CV_BUILD=1`) and prints the CV, so an
  overflowing CV fails the check.
- **`main` auto-deploys**: do feature work on a branch.
