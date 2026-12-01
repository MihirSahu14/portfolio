# Portfolio redesign: index layout + pixel games

Date: 2026-11-30
Mockup: `.superpowers/brainstorm/880-1796094443/content/site-v6.html`. This is the visual source of truth; port its markup, CSS and canvas code.

## Goal

Make mihirsahu.dev simpler and quicker to read. A recruiter sees who Mihir is in one screen and reaches any section in one click. A few small pixel games and easter eggs give it personality without getting in the way.

## Visual system

- **Font:** JetBrains Mono for everything, via `next/font/google`.
- **Dark theme (default):** bg `#0d0d0d`, fg `#e8e6e1`, muted `#8a8780`, line `#262626`, accent `#ffcc66`, pix `#7ee787`, hot `#ff7b72`, cool `#79c0ff`.
- **Light theme:** bg `#f6f3ec`, fg `#141414`, muted `#55524b`, line `#cfc8b8`, accent `#9a4a0b`, pix `#17692e`, hot `#b3261e`, cool `#1550b8`.
- **Theme toggle:** a `[ light ]` / `[ dark ]` text toggle, top right. The choice is saved in localStorage.
- **Layout:** one column, max width 760px, flat. No cards, no gradients, no glow.
- **Canvases:** all DPR-scaled so pixels and text stay crisp.

## Routes

Separate Next.js routes, each a real page. This replaces the mockup's hash router.

| Route | Content |
|---|---|
| `/` | Name, typed tagline, short bio, space invaders, numbered index, footer, prompt |
| `/about` | Bio + skills rows |
| `/work` | Experience list (from `experienceItems`) |
| `/projects` | Projects (from `featuredProjects`), with demo and code links |
| `/games` | Games (from `featuredGames`) + snake canvas |
| `/resume` | Embedded PDF viewer (`<iframe src="/Mihir_Sahu_Resume.pdf#navpanes=0&view=FitH">`) + download link |

On every sub-page, the top-left `← ~/mihir` link goes home.

## Home page

1. `mihir sahu` heading, then the typed tagline "building ai agents and game worlds".
2. Bio: "AI engineer in San Francisco. I build AI agents that do real work, like six games shipped in a day and a small open model that beat Claude at 32x lower cost. On the side, I make games."
3. **Space invaders canvas (230px tall)**
   - Plays itself: a bot ship dodges bombs and aims.
   - Arrow keys and space take over.
   - Personal touches: "BUGS SQUASHED" score, "BUILD v0.N" waves, mothership hits show project names, "SHIPPED v0.N ✓" when a wave is cleared, "git revert HEAD..." on game over.
   - Shields are pixel icons: dog, gamepad, heart, robot.
4. Hint line: `← → space to play`, followed by the Konami keycaps (↑↑↓↓←→←→BA). Each keycap lights up as it's typed.
5. Numbered index:
   - i about
   - ii work
   - iii projects
   - iv games
   - v resume

   Each row has a short muted description on the right.
6. **Footer:** email, GitHub and LinkedIn links, each with its logo as inline SVG. On the right, a pixel cat with a "pet me →" label.
7. **Prompt:** `visitor@mihirsahu:~$`, which shows what you type.
   - Commands: help, hi, hello, whoami, hire, cat, sudo, ls, clear.
   - help, hi, hire and whoami answer as soon as they're typed.

## Easter eggs

- **Konami code:** keycaps fill in as you type it. On success, pixel invaders rain down for 4.2s with the toast "cheat code accepted: +∞ lives".
- **Cat:** each click shows a heart.
  - 8 pets within 1.5s each starts the finale.
  - **Footer cat:** `ok-cat.gif` (thumbs up); swaps to `ok-cat-pet.gif` for 1.2s on each click.
  - **Real cat:** `oiia-sheet.webp`, the user's OIIA gif with the green screen removed, as a 103-frame sprite sheet (540 KB).
  - **Driven by `oiia.mp3`:** playback starts at 16s. An AnalyserNode measures loudness every frame, and that loudness sets the spin speed, glow, shake and rings.
    - **Drift (16–22s):** the cat moves from the footer to the centre, spinning slowly.
    - **Build (22–28s):** cats spawn and the spin follows the loudness. Each cat gets an RGB tint and a glow of the same hue, and both get stronger as it builds.
    - **Dip (28–33.5s):** the page darkens and the cats are pulled into the main cat, which charges up with a bright glow.
    - **Drop (33.5s, the loudest point):** flash, explosion, and 70 or more rainbow cats burst outward with the beat. Ends at 39.5s, the audio fades, then the toast "the cat has 8 lives left."
  - Trim `oiia.mp3` to 16–40s before shipping (about 0.5 MB). With no audio file, it falls back to a synthesized loop.
  - "esc to stop" shows top right the whole time.
  - **Media slots:** `CAT_IMG`, `CAT_AUDIO` and `CAT_CREDIT`. The user supplies the files and is responsible for their rights. When `CAT_CREDIT` is set, it shows bottom right during the finale.
  - Audio only starts after the user's click (browser autoplay rules).

## Component breakdown

- `src/components/games/invaders.tsx`, `snake.tsx`, `pixel-cat.tsx`: client components. Each one owns a canvas and a `requestAnimationFrame` loop, and cleans up on unmount.
- `src/components/eggs/` holds:
  - `konami.tsx` (keycaps + rain)
  - `prompt.tsx`
  - `oiia.ts` (the finale, as an imperative function)
  - `toast.ts`
- `src/components/site-shell.tsx`: top bar (home link + theme toggle) and page wrapper.
- `src/data/site.ts`: unchanged as the data source.
- Old `feature-card`, `section` and `sprite-cluster` components are deleted once nothing uses them.

## Accessibility and performance

- Games pause when off-screen (IntersectionObserver) and under `prefers-reduced-motion`. The finale is also skipped under reduced motion; the cat just shows a toast instead.
- Canvases get `aria-hidden`. All real content is plain HTML text and links.
- Keyboard handlers ignore keys while focus is in an input.
- Arrow keys only stop the page from scrolling while the invaders canvas is in view.

## Testing

- `npm run build` passes.
- Manual browser check, in both themes, at desktop and 375px widths:
  - each route renders, and the resume iframe loads
  - Konami, the prompt commands, the cat finale and esc-to-stop all work
  - no console errors

## Out of scope

- Mockup-only controls (palette, accent, shield and font panel).
- Any change to resume content or LinkedIn.
