# FOUNDATION.md: how to build a section of "Night cut"

The site is one Singapore night told as a sequence of shots. The hero (`#introduction`) is finished and is the quality bar. Every other section is built **only** from what this file describes. If you need something the foundation does not have, ask the lead; do not edit shared files.

Read first: `BRIEF` rules (content verbatim from `CONTENT.md`, original art only, body text plain, motion never gates content), then this file, then `webpage/src/sections/Hero/` as the worked example.

---

## 1. Run and test

```bash
cd webpage
npm ci
npm start                    # dev server, http://localhost:3000
npm test                     # verifies src/content/*.ts and public/index.html against CONTENT.md
CI=true npm run build        # what GitHub Actions runs; any ESLint warning fails it
```

- Test motion on this Windows PC: it reports reduced motion by default. Add `?motion=full` (or `?motion=reduce`) to override for a page load. `?opening=1` forces the opening to play again. In puppeteer, use `emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }])`.
- The opening plays once per browser session (`sessionStorage.hasVisitedSite`). Clear it, or use `?opening=1`.
- Check 375, 768 and 1440 wide, both lighting states (toggle in the nav; stored in `localStorage['et-theme']`), reduced motion, keyboard only, no horizontal scroll, no console errors.

## 2. File ownership

| Path | Owner |
|---|---|
| `src/styles/*`, `src/foundation/**`, `src/shell/**`, `src/App.tsx`, `src/index.tsx`, `public/**`, `src/content/**` | foundation / lead. **Read-only for section builders.** |
| `src/sections/Hero/**` | foundation (finished) |
| `src/sections/TechTerminal/**` | TechTerminal builder |
| `src/sections/Experience/**` | Experience builder |
| `src/sections/Projects/**` | Projects builder |
| `src/sections/Interests/**` | Interests builder |
| `src/sections/Footer/**` | Footer builder |

Inside your folder you may add files (a `scene.ts` for your art, sub-components), but keep **one** CSS file per section, every class prefixed with your section prefix: `.sec-tech`, `.sec-work`, `.sec-projects`, `.sec-interests`, `.sec-footer`. Never restyle `.et-*` classes from a section file except through the custom properties documented below.

The stubs are already mounted in `App.tsx` in page order with the right ids and scene cuts. Keep the exported component name and the `SectionFrame` id. Do not change `App.tsx`; ask the lead if a cut type or colour should change.

## 3. Content

All visible text is in `src/content/*.ts`, generated from `CONTENT.md` character for character and checked by `npm test`. **Import it; never retype it.** Do not add visible copy (no taglines, no "episode" numbers, no Japanese lettering, no labels like "01"). CSS `text-transform: uppercase` for display is fine.

| Module | Exports |
|---|---|
| `site.ts` | `EMAIL`, `NAV`, `SOCIAL` (GitHub/LinkedIn/Email with label, href, external), `SKIP_LABEL`, `OPENING_SESSION_KEY` |
| `hero.ts` | `AVATAR`, `HERO_LINES`, `BIO`, `REACH_LABEL`, `RESUME` |
| `terminal.ts` | `TERMINAL_CAPTION`, `TERMINAL_TITLE`, `TERMINAL_PROMPT`, `TERMINAL_WELCOME`, `TERMINAL_CLEARED`, `terminalNotFound(cmd)`, `TERMINAL_COMMANDS` (help, about, skills, experience, contact, pokemon; `clear` is behaviour) |
| `tech.ts` | `TECH_HEADING`, `TECH_STACK` (4 categories, items in order) |
| `experience.ts` | `EXPERIENCE_HEADING`, `JOBS` (8 entries newest first: role, company, duration, bullets, tech names) |
| `projects.ts` | `PROJECTS_HEADING`, `PROJECTS` (title, description, link, image, imageAlt, tech) |
| `interests.ts` | `INTERESTS_HEADING`, `VGC_IMAGE`, `VGC_HEADING`, `VGC_PARAGRAPHS`, `ARTICLES_HEADING`, `ARTICLES_INTRO`, `ARTICLES` |
| `footer.ts` | `copyright(year?)` |
| `logos.ts` | `TECH_LOGOS[name]` = baseline hot-linked logo URL, or `null` where the baseline URL is broken |

Tech logos are an owner decision (CONTENT.md AMBIG): show names as text (`Chip`) by default; if you show a logo, it is decoration next to the name (`alt=""`), and a `null` entry shows the name only.

## 4. Tokens (`src/styles/tokens.css`)

Use the variables; never hard-code a colour or a timing.

**UI colour** (each has a night and a morning value; AA verified for the pairs listed):

| Token | Use |
|---|---|
| `--c-page` | page background between shots |
| `--c-surface` / `--c-surface-2` | opaque slabs carrying text |
| `--c-text` / `--c-text-mute` | body text on surface (≥ 7:1) |
| `--c-accent` | THE hot accent: fills, rules, hard shadows. One per frame where possible |
| `--c-on-accent` | text on accent fills (≥ 5.4:1) |
| `--c-accent-text` | accent used as small text on surface (≥ 5:1) |
| `--c-rim` | cold rim light, keylines |
| `--c-focus` | focus outline |
| `--c-ink` | ink lines and ink slabs |
| `--title-slab`, `--title-text`, `--title-ghost`, `--title-keyline` | title cards (always dark slab, light letters, both states) |

**Scene tones** `--sc-*` (sky0..2, cloud*, far, deep, body, mid, lit, rim, ink, corridor, warm, glass, accent, signal-off, figure, lamp, cloth1..3, wet, puddle, glow-*, rain-*): used by the art through `.t-<tone>` classes. Base tone for a shot: `--sc-sky0` street, `--sc-deep` void deck, `--sc-body` platform, `--sc-sky1` rooftop, `--sc-mid` overpass, `--sc-wet` kerb.

**Type:** `--font-display` (Anton, titles only), `--font-body` (Inter), `--font-mono` (system monospace, for the terminal). Sizes: `--fs-hero`, `--fs-display-l|m|s`, `--fs-lead`, `--fs-body` (17px, 16px on phones), `--fs-small`, `--fs-label` (uppercase + `--track-label`), `--fs-mono`. Weights `--fw-body`, `--fw-strong`, `--fw-heavy`.

**Space:** `--sp-1..10` (4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px), `--gutter` (page side padding), `--section-pad`, `--measure` (62ch).

**Geometry:** `--cant` (−6°, the house angle), `--cant-soft` (−3°), `--cant-counter` (+4°), `--skew-btn` (−12°). Ink weights `--ink-hair|thin|mid|heavy|slab` (1.5 → 8 px). Hard shadows `--off-s|m|l|xl` (4, 6, 10, 16 px), **never blurred**.

**Layers:** `--z-backdrop` 0, `--z-fg-art` 2, `--z-content` 3, `--z-cut` 4, `--z-rail` 20, `--z-nav` 30, `--z-skip` 40, `--z-top` 50.

**Breakpoints** (literal in media queries; mirrored in `foundation/tokens.ts`): 480, 768, 1024, 1440. Phones get their own layout at ≤ 600px.

**Motion:** `--dur-anticipate` 90ms · `--dur-snap` 130ms · `--dur-settle` 260ms · `--dur-smash` 180ms · `--dur-wipe` 420ms; easings `--ease-anticipate`, `--ease-snap`, `--ease-settle`, `--ease-smash`, `--ease-cut` (`steps(1,end)`), `--ease-twos` (`steps(6,end)`, for scroll-linked moves). JS mirror: `MOTION` in `foundation/tokens.ts`.

## 5. Components (`import { … } from '../../foundation'`)

### SectionFrame: a shot
```tsx
<SectionFrame id="work" shot="platform" labelledBy="work-title" className="sec-work"
  backdrop={<>
    <SceneLayer depth={0.9}><SceneArt build={skyPlate} /></SceneLayer>
    <SceneLayer depth={0.5}><SceneArt build={platformPlate} preserve="xMidYMax slice" /></SceneLayer>
  </>}>
  <TitleCard id="work-title">{EXPERIENCE_HEADING}</TitleCard>
  …
</SectionFrame>
```
Full-bleed section, opaque base tone per `shot` (`street | voiddeck | platform | rooftop | overpass | kerb`), backdrop layers behind content, `data-offscreen` while out of view (loops inside pause). Content column: `.et-frame__content` (max 1280 + gutters, `--section-pad` top/bottom). Override padding through your own class, e.g. `.sec-work .et-frame__content { … }`.

### SceneLayer + SceneArt + Rain: painted backdrops
- `SceneLayer depth`: 1 = far (lags most when scrolling), 0 = content plane, negative = foreground. Parallax is pure CSS (scroll timelines); browsers without them and reduced motion get the static frame. Layers extend `--pdist` (default 18vh) above and below the frame; set `--pdist` on your section class to change the travel.
- `SceneArt build={fn}`: `fn` is a **module-level** function returning SVG markup (from a `Painter`). It is run once per page load and cached. Default viewBox `0 0 1600 1000`, `preserve="xMidYMid slice"`.
- `<Rain density="far|near" />`: tiled CSS rain, auto-paused offscreen, static under reduced motion, nearly off in the morning.

### SceneCut: the cut between shots
```tsx
<SceneCut type="slash" />   // types: slash | shutter | burst; flip = pieces enter from the other side
```
A decorative canted slab slammed across the seam between two shots. It takes no layout height, so two paintings butt straight into each other. Sections keep text clear of it with `--cut-clear` (top) and `--cut-clear-end` (bottom), which `SectionFrame` applies by default. Its ink base always covers the seam; the bars on it build with scroll, stepped on twos, where scroll timelines exist. Page order in `App.tsx`: street →slash→ platform →burst→ rooftop →shutter→ void deck →slash(flip)→ overpass →shutter→ kerb.

When you write scroll-linked CSS, use animation longhands only: the minifier moves an `animation` shorthand last, which resets `animation-timeline`.

### TitleCard: section titles
```tsx
<TitleCard id="projects-title">{PROJECTS_HEADING}</TitleCard>
<TitleCard as="h3" size="m">{VGC_HEADING}</TitleCard>
<TitleCard size="s" counter>{ARTICLES_HEADING}</TitleCard>
```
Anton, uppercase, canted; each word on its own dark slab with a hard accent shadow and a cold keyline; `ghost` adds the accent letter echo (hero only, please); `stack` puts words on separate lines; `counter` uses the opposing cant. Text contrast never depends on the art. Children must be a plain string.

### Slab: panel for body content
```tsx
<Slab cut="chamfer" shadow="accent" keyline="rim">…</Slab>
```
`tone`: surface | surface-2 | ink | accent. `cut`: chamfer | notch | slant | none. `shadow`: accent | ink | none (hard shadow follows the cut). `keyline`: accent | rim | none (left edge). Opaque, so text on it always passes AA. Never use translucent "glass".

### Button
```tsx
<Button href={RESUME.href} download={RESUME.download} icon="download">{RESUME.label}</Button>
<Button onClick={…} variant="secondary">…</Button>
```
Skewed slab, hard shadow. Hover/focus: anticipation → snap → settle with speed lines; press collapses the shadow. `<a>` with `href`, otherwise `<button>`. `external` adds `target=_blank rel=noopener noreferrer`.

### InkLink, Chip, Icon, SocialLinks, ImageFrame
- `<InkLink href external>`: inline body link (bold, accent underline).
- `<Chip tone="ink|paper|accent" as="li" lead={<img alt="" …/>}>Python</Chip>`: non-interactive label.
- `<Icon name="github|linkedin|mail|download|sun|moon|arrowDown|external|terminal|close" size />`: original line icons, `aria-hidden`; the control needs its own text or `aria-label`.
- `<SocialLinks variant="text|icons" />`: GitHub/LinkedIn/Email from content. `icons` shows the old tooltip text on hover/focus and uses it as the accessible name.
- `<ImageFrame src alt ratio="4 / 3" load="lazy|eager|idle" position="50% 40%" shape="cant|square" />`: inked frame, accent hard shadow, reserved space (no CLS), graceful failure (hatched plate with the same accessible name). `idle` defers the request until after first paint (third-party images above the fold).

### Hooks
`useReducedMotion()`, `useMotion()`, `motionIsReduced()`; `useTheme()` → `{ theme, setTheme, toggle }`; `useInView(ref, { rootMargin, initial })` (starts **true** so nothing is stuck hidden if the observer never fires); `useOffscreenPause(ref)` (sets `data-offscreen`); `useActiveSection(ids)`; `useHashScroll()` (app shell only).

## 6. Drawing rules (the shared world)

Build your art with `Painter` + the pieces in `foundation/art/pieces.ts`, in a `scene.ts` inside your section folder. The hero's `heroScene.ts` is the reference.

```ts
import { Painter, sky, farBlocks, hdbBlock, viaduct, pier, signal, streetLamp, cables, railing, wetGround, reflections, glow, rect, ink } from '../../foundation';
export function platformPlate() {
  const p = new Painter();
  sky(p, { w: 1600, h: 1000, gradientId: 'work-sky' });         // gradient ids must be unique on the page
  farBlocks(p, { x0: 0, x1: 1600, ground: 700, minH: 120, maxH: 260 });
  railing(p, { x0: -40, x1: 1640, y0: 820, y1: 790, bottom: 1100 });
  return p.toString();
}
```

Pieces: `sky`, `farBlocks` (skyline), `hdbBlock` (corridors, tubes, doors/windows, columns, lift core, downpipes, aircon units, laundry poles, two-tone clipped cast shadow, variable ink), `viaduct` (coffered underside, ribs, fascia, noise panels), `pier`, `signal` (crossing signal with the standing-figure pictogram), `streetLamp`, `cables`, `railing`, `wetGround`, `reflections` (broken ripples under each light), `glow` (light pool; the only soft gradient allowed), `burst` (speed lines). Primitives: `rng(seed)`, `poly`, `rect`, `quad`, `ellipse`, `ink(points, w0, w1, w2)` (variable-width brush line), `line`, `mix`, `lerp`.

Rules:
1. **Cel shading:** 2-3 hard-edged tones per mass (base `body`, half tone `mid`, core shadow `deep`/`ink`), plus a `lit`/`rim` edge toward the light. No gradients on forms, no blur, no SVG filters.
2. **Ink:** variable width; heavier near the camera and at the base of objects, tapering away. Use `ink()`, not `stroke`.
3. **One hot accent per shot** (`accent`): the signal, a lamp-lit sliver, a hard shadow. Everything else stays in the night palette.
4. **Use tones, never hex:** every fill goes through `p.fill('<tone>', …)` so the morning relight works for free. Check your shot in both states.
5. **Seeded:** pass seeds; no `Math.random`. Same drawing on every load.
6. **Budget:** keep a section's art under ~250 SVG elements (`countElements(svg)`); the Painter merges same-tone runs. Generate once (module-level `build` functions); never per frame.
7. **Light logic:** the street is lit from below and the left (lamps, signal); rims face the light; rain falls straight; reflections sit directly under their source.
8. **Text never sits on bare art.** Put text on a `Slab`, a `TitleCard`, an ink strip (see `.hero__line`), or a frame region you keep dark/flat. Then check with pixels (see section 9).
9. Do not draw text, numbers, logos, or existing characters into the art.

### Section shots (so the page reads as one night)
| Section | Shot | Suggested set |
|---|---|---|
| Hero (done) | street | under the rail viaduct in the rain; signal, lamp, HDB block |
| TechTerminal | void deck | under the block: fluorescent tubes on a low ceiling, pillars, letterbox wall in shadow, the terminal as the glowing thing in the dark |
| Experience | platform | elevated MRT platform at night: track running across the frame, platform edge, canopy ribs; the 8 jobs as stops along a line, newest first |
| Projects | rooftop | multi-storey car-park roof: rain stopped, puddles, skyline (`farBlocks`), lamp posts; project cards as lit panels |
| Interests | overpass | pedestrian overhead bridge: railings, cables, the signal far below; warm windows |
| Footer | kerb | back at street level: wet road, the signal's red reflection, the night ends |

## 7. Motion rules

Spend motion on a few moments; content never waits for it.

Animate:
- the hero opening (done), scene cuts (done), section-specific **one** signature move at most (e.g. a timeline line drawing on scroll, terminal output appearing),
- hover/press on interactive things with anime timing: **anticipation** (small pull-back, `--dur-anticipate`, `--ease-anticipate`) → **snap** (`--dur-snap`, `--ease-snap`, slight overshoot) → **settle** (`--dur-settle`, `--ease-settle`). See `Button.css` and `Nav.css`.
- cuts, not fades: change state on `steps(1,end)` or `--ease-twos`.

Do not:
- fade or slide in text, cards, or images on scroll (no "reveal on scroll" for content). Content is visible and clickable from the first frame.
- animate layout properties; animate `transform`, `translate`, `scale`, `opacity` only (and only on decorative elements for opacity).
- add scroll-jacking, scroll snapping, or JS scroll listeners for effects (use CSS scroll timelines; wrap in `@supports (animation-timeline: view())` and `[data-motion="full"]`).
- loop anything that is offscreen (`useOffscreenPause` / `data-offscreen`), or flash: no more than the hero's single flash on the page.

Reduced motion: `<html data-motion="reduce">` (set before first paint). Base CSS cuts all CSS animation and transition durations to ~0 under it; scroll timelines are not attached; rain stops. Your section must look complete and composed in that state; test it.

## 8. Accessibility rules

- One `h1` (hero). Each section: `SectionFrame labelledBy` → its `TitleCard id`. Sub-headings `h3`.
- Keyboard: everything reachable in visual order, visible focus (`--c-focus` outline, don't remove it), no keyboard traps (the terminal input must let Tab leave).
- Every unlabeled control needs an accessible name; prefer existing content text (e.g. the scroll-down arrow is named "Experience"). Report any new invented name to the lead.
- External links: `target="_blank" rel="noopener noreferrer"` (use `InkLink external`, `Button external`).
- Images: content images keep their CONTENT.md alt; decorative images `alt=""`; art is `aria-hidden`.
- Contrast: AA (4.5:1 body, 3:1 large ≥ 24px or ≥ 18.66px bold) in **both** lighting states, measured against the actual pixels behind the text, not the token.
- Touch targets ≥ 44px. No horizontal scroll at 375. Respect `scroll-padding-top` (sticky nav): don't add your own offsets.

## 9. Verify before handing back

1. `npm test` and `CI=true npm run build` pass, no warnings.
2. Screenshots at 375×812, 768×1024, 1440×900, night and morning, plus reduced motion.
3. Pixel contrast: hide text (`color: transparent`), screenshot, and compare each text box's colour with the 2nd-percentile worst background pixel. (A ready script used for the hero is described in the foundation report.)
4. `document.documentElement.scrollWidth === innerWidth` at 375.
5. Lighthouse mobile performance stays ≥ 90 with your section added (final gate 85).
6. No console errors or warnings.

## 10. Shell (for reference)

- `shell/Nav.tsx`: fixed nav (Home, Experience, Projects, Interests), active state from `useActiveSection`, by position; the tech stack and footer highlight nothing, lighting toggle (`aria-label="Light mode"`, `aria-pressed`). Relight plays a diagonal View-Transition wipe when motion is allowed.
- `shell/SocialRail.tsx`: fixed icon rail on ≥ 1280px between the hero and the footer (inert while hidden).
- Skip link → `#main`. Hash deep links `#introduction #work #projects #interests` work on load and skip the opening.
- `public/index.html`: head metadata exactly per CONTENT.md, self-hosted fonts (OFL licences in `public/fonts/`), boot script for theme/motion/opening (no flash), noscript. `public/404.html` redirects to `/`.
- Icons: `favicon.ico` (16/32/48), `logo192.png` (ET mark), `logo512.png` (OG/Twitter/manifest; hero art + "Ervin Tan" + "Software Engineer"), all generated from this site's own art.

## Round 2 additions

- **Body face:** Do Hyeon (SIL OFL), self-hosted and extended with é, É, dashes, ellipsis and a longer comma (see `public/fonts/OFL-DoHyeon.txt`). One weight only: stress with colour or size. This replaces Inter everywhere above.
- **`Bubble` / `BubbleMark`:** chat bubbles. Text must be existing content from `src/content`; marks (dots, !, ?, ♪) are decorative. They pop once on first sight and are always readable.
- **Hero title:** built by hand with the TitleCard classes so each letter can animate; a visually hidden span carries the name.
- **Projects:** a project without a `link` renders as a plain article; add `link` in `src/content/projects.ts` and the card becomes a link. The first entry is the headline panel.
- **Ambient loops:** transform/opacity only, at most about six per section, paused off screen, absent under reduced motion.
- **Signal green:** `--sc-go`, `--sc-glow-go`.
