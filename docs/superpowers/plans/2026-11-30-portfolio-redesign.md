# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current pixel-scene single page with the index-layout design from `docs/superpowers/specs/2026-11-30-portfolio-redesign-design.md`.

**Architecture:** Server-rendered pages read `src/data/site.ts`. All animated parts sit in client components:
- three canvas games
- an easter-egg installer for the home page

The canvas and easter-egg code is ported almost verbatim from the approved mockup (`MOCK` below) into two TS modules. Media is served from `public/`.

**Tech Stack:** Next.js 16.2.4 (App Router), React 19, `next/font/google`, plain CSS in `src/app/globals.css`.

`MOCK` = `.superpowers/brainstorm/880-1796094443/content/site-v6.html`. This is the source of truth for markup, CSS and canvas code.

## Global Constraints

- **Font:** JetBrains Mono everywhere. Press Start 2P is used only for canvas text in the cat finale.
- **Dark theme:** `--bg:#0d0d0d; --fg:#e8e6e1; --muted:#8a8780; --line:#262626; --accent:#ffcc66; --pix:#7ee787; --hot:#ff7b72; --cool:#79c0ff`.
- **Light theme** (`[data-theme=light]`): `--bg:#f6f3ec; --fg:#141414; --muted:#55524b; --line:#cfc8b8; --accent:#9a4a0b; --pix:#17692e; --hot:#b3261e; --cool:#1550b8`.
- **Theme handling:** keep the existing `data-theme` attribute, the localStorage key `theme`, and the no-flash inline script.
- **Shields:** dog, gamepad, heart and robot icons only. No mockup control panel.
- **Content:** no change to resume content. Don't name allNeurons clients.
- **Git:** commit and push only when the user asks; they asked to ship.

---

### Task 1: Media into `public/`

**Files:**
- Create: `public/oiia-sheet.webp`, `public/ok-cat.gif`, `public/ok-cat-pet.gif` (copied from the MOCK folder)
- Create: `public/oiia.mp3` (trimmed to 15.0–41.0s, cut at MP3 frame boundaries)
- Create: `scripts/trim-mp3.py` (frame-boundary trimmer; asserts the output duration is within 0.1s of 26s)

- [ ] **Step 1:** Copy the three images.
- [ ] **Step 2:** Run `python scripts/trim-mp3.py <src> public/oiia.mp3 15 41`. Expected output: `ok 26.0s`, file size < 1 MB.

### Task 2: Retro canvas games module

**Files:**
- Create: `src/lib/retro/games.ts`. Exports `invaders(cv)`, `snake(cv)` and `term(cv)`, each returning a stop function. It also exports the shared `css()` helper.
- Create: `src/components/retro-canvas.tsx`. Client component `<RetroCanvas game="invaders" | "snake" | "term" height={n} />`. It runs the game while the canvas is on screen (IntersectionObserver), not under `prefers-reduced-motion`, and stops it on unmount.

**Interfaces:**
- Produces: `css(name: string): string` and `games: Record<"invaders"|"snake"|"term", (cv: HTMLCanvasElement) => () => void>`.

- [ ] **Step 1:** Port MOCK lines 145–299, dropping the `cat` game. Shields are fixed to `icons`.
- [ ] **Step 2:** Make each loop stop on a returned `stop()` instead of `cv.isConnected`.
- [ ] **Step 3:** Arrow keys and space only call `preventDefault` while the invaders canvas is in view, and never while focus is in an input.

### Task 3: Easter eggs module

**Files:**
- Create: `src/lib/retro/eggs.ts`. Exports `installEggs(root: HTMLElement): () => void`. It ports, from MOCK:
  - `toast`, `heart`, `oiia` (with `OIIA_T`, `OIIA_HITS` and `OIIA_SUSTAIN`), `oiiaSound`
  - Konami keycaps + `invaderRain`
  - the prompt
  - the pet handler

  Audio offset: `AUDIO_OFFSET = 15`, and the song starts at `T.start - AUDIO_OFFSET`.
- Create: `src/components/home-eggs.tsx`. Client component that calls `installEggs(document.body)` in `useEffect`.

- [ ] **Step 1:** Port the MOCK eggs block, with media paths `/oiia-sheet.webp`, `/oiia.mp3`, `/ok-cat.gif` and `/ok-cat-pet.gif`.
- [ ] **Step 2:** Under `prefers-reduced-motion`, 8 pets shows the toast only.
- [ ] **Step 3:** Canvas text uses `css('--font-pixel')` in place of the literal `'Press Start 2P'`.

### Task 4: Shell, theme, fonts, CSS

**Files:**
- Modify: `src/app/layout.tsx`. Adds `next/font` JetBrains Mono (`--font-mono`) and Press Start 2P (`--font-pixel`), and updates the themeColor values.
- Rewrite: `src/app/globals.css`. MOCK CSS (lines 8–49 + the eggs `<style>`), with `.light` mapped to `[data-theme=light]` and the mockup-only rules removed.
- Rewrite: `src/components/site-shell.tsx`. Top bar: `~/mihir` on home or `← ~/mihir` elsewhere, plus the theme toggle.
- Rewrite: `src/components/theme-toggle.tsx`. A text button showing `[ light ]` or `[ dark ]`.
- Delete: `src/components/feature-card.tsx`, `section.tsx`, `sprite-cluster.tsx`, and `public/art/` if nothing else references them.

### Task 5: Pages

**Files:**
- Rewrite: `src/app/page.tsx` (home, per the MOCK `pages.home` markup, using `<Link>` for the index)
- Create: `src/app/about/page.tsx`, `src/app/work/page.tsx`, `src/app/projects/page.tsx`, `src/app/games/page.tsx`
- Rewrite: `src/app/resume/page.tsx` (iframe `/Mihir_Sahu_Resume.pdf#navpanes=0&view=FitH`, plus a download link)
- Modify: `src/data/site.ts`. Remove `navItems` if it ends up unused.

- [ ] **Step 1:** Write each page from the MOCK `pages.*` templates.
- [ ] **Step 2:** Run `npm run build`. Expected: compiles, with all six routes static.

### Task 6: Verify and ship

- [ ] **Step 1:** Run `rm -rf .next` and start the dev preview.
- [ ] **Step 2:** Check each route in dark and light themes, at desktop width and 375px. Confirm no console errors.
- [ ] **Step 3:** Test Konami, the prompt (help/hi/hire), the pet swap, the full finale with audio in Chrome, and Esc.
- [ ] **Step 4:** Commit (excluding `.superpowers/`), then `git push origin HEAD:main` after an ancestor check.
