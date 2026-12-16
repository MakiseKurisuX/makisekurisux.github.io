# CONTENT.md: content checklist for the anime rebuild

This is the checklist the rebuild is verified against. Every item below must appear in the new site **unchanged**: same wording, punctuation, typos, dates, link targets. Items may be reordered or regrouped, never rewritten, cut or invented.

- **Baseline:** the on-disk, **uncommitted** working copy of `D:\ervintan.github\ervintan.github.io\webpage` (on top of commit `c4a8650`), audited 2026-12-16. That version has never been deployed. The live site (https://makisekurisux.github.io) still serves the committed `c4a8650` build. Section 15 lists the user-visible differences between the two. **The owner confirmed this uncommitted baseline on 2026-12-16.**
- **Note for builders:** the `anime-rebuild` worktree was branched from `c4a8650`, so it does **not** contain the uncommitted files (Terminal.tsx, Footer.tsx, ThemeContext.tsx, the new hero text and so on). Read baseline sources from the main folder `D:\ervintan.github\ervintan.github.io\webpage\src\...`. All `file:line` references below are to those on-disk files.
- **`<EMAIL>` placeholder:** the audit tooling's privacy guard refused to write the owner's email address into this file. Wherever this file says `<EMAIL>`, the real value is the address in `IntroductionSection.tsx:200` (link text). The same string appears in `IntroductionSection.tsx:192`, `SocialLinks.tsx:81` and `Footer.tsx:81` as `mailto:<EMAIL>`, and in `Terminal.tsx:30`. Copy it from source, character for character.
- **Transcription rules:** text in `code spans` or fenced blocks is verbatim. "–" is an EN DASH (U+2013), "—" is an EM DASH (U+2014), "-" is a hyphen. They are not interchangeable here. Emoji are part of the text.
- **Labels:** **[CONTENT]** (default) must be kept. **[CHROME]** is decorative or structural UI text whose loss is not a content loss; it may be restyled or replaced, but nothing should be invented in its place without asking. **[AMBIG]** means the owner should decide.

---

## 0. Page map (render order)

The site is a single page with no routes. Order in `App.tsx`:

1. Opening animation overlay (`SVGDrawingAnimation`), first visit per browser session only
2. Scroll progress bar (fixed, top) and floating background shapes (decorative)
3. Vanta.js "NET" animated background (fixed, full screen)
4. Navbar (fixed, appears only after `scrollY > 100`)
5. Fixed social rail, left side (md and up only)
6. `#introduction` hero / intro: avatar, typed headline, bio, email, resume button, terminal, tech stack, scroll-down button
7. Divider "⋯"
8. `#work` "Professional Journey" timeline (7 entries)
9. Divider "〰"
10. `#projects` "Featured Projects" (2 cards)
11. Divider "</>"
12. `#interests` "Beyond Code" (Pokémon VGC)
13. Footer

Section anchor IDs used by the nav and by URL hashes: `introduction`, `work`, `projects`, `interests`.

---

## 1. Document head and static files

Source: `webpage/public/index.html`

- [ ] **META-01** `<title>`: `Ervin Tan — Software Engineer | AI, Full-Stack, LLM Systems` (index.html:50)
- [ ] **META-02** `meta description`: `Ervin Tan — Software Engineer specializing in AI systems, LLM pipelines, and full-stack development. Previously at Visa, GovTech Singapore and GIC. NUS Computer Science.` (12-13) **(UPDATED 2026-12-16 with owner approval; differs from old source.)**
- [ ] **META-03** `og:type` = `website` (16)
- [ ] **META-04** `og:url` = `https://makisekurisux.github.io/` (17)
- [ ] **META-05** `og:title` = `Ervin Tan — Software Engineer | AI, Full-Stack, LLM Systems` (18)
- [ ] **META-06** `og:description` = `Software Engineer. Previously at Visa and GovTech Singapore, and architected autonomous LLM research pipelines at GIC. NUS CS (AI + SWE).` (19-20) **(UPDATED 2026-12-16 with owner approval; differs from old source.)**
- [ ] **META-07** `og:image` = `%PUBLIC_URL%/logo512.png` (21). Note: logo512.png is the default Create React App React logo.
- [ ] **META-08** `twitter:card` = `summary_large_image` (24)
- [ ] **META-09** `twitter:title` = `Ervin Tan — Software Engineer` (25)
- [ ] **META-10** `twitter:description` = `Previously at Visa, GovTech Singapore and GIC. NUS CS. Singapore Pokémon VGC National Champion.` (26-27) **(UPDATED 2026-12-16 with owner approval; differs from old source.)**
- [ ] **META-11** `twitter:image` = `%PUBLIC_URL%/logo512.png` (28)
- [ ] **META-12** `theme-color` = `#0a0a0a` (11); `<html lang="en">`; viewport `width=device-width, initial-scale=1`; charset utf-8
- [ ] **META-13** Favicon `<link rel="icon" type="image/png" href="%PUBLIC_URL%/favicon.ico">` (9); `apple-touch-icon` = `logo192.png` (30); `manifest` = `manifest.json` (35)
- [ ] **META-14** `<noscript>`: `You need to enable JavaScript to run this app.` (54) [CHROME]
- **META-15** [CHROME] External head resources: Google Fonts (Inter 400-700, Anonymous Pro 400/700 regular and italic) (5-7); three.js r121 from cdnjs (38); `vanta@latest` vanta.net.min.js from jsdelivr (39). These are implementation, not content, and may be dropped.
- **META-16** No structured data (JSON-LD) and no canonical link exist.
- [ ] **META-17** `public/manifest.json` (unchanged CRA boilerplate): `"short_name": "React App"`, `"name": "Create React App Sample"`, icons favicon.ico (`64x64 32x32 24x24 16x16`), logo192.png (192x192), logo512.png (512x512), `"start_url": "."`, `"display": "standalone"`, `"theme_color": "#000000"`, `"background_color": "#ffffff"`. [AMBIG] This is boilerplate, not real content. Ask the owner before changing it.
- [ ] **META-18** `public/robots.txt`: `# https://www.robotstxt.org/robotstxt.html` / `User-agent: *` / `Disallow:` (allows everything)
- [ ] **META-19** `public/404.html`: `<meta http-equiv="refresh" content="0;url=/" />`, an empty page that immediately redirects to `/`.

---

## 2. Opening animation (`components/SVGDrawingAnimation.tsx`, rendered from App.tsx:56-63)

- **INTRO-01** [CHROME, plus an artwork problem] Full-screen dark gradient overlay. SVG paths (viewBox `0 0 750 553`) are stroke-drawn over 3 s, then filled `#150609` and `#fdf5fa`. Eight sparkles. A 4-second progress bar runs along the bottom. Main content fades in 0.5 s after the overlay ends. **The path data is copied from `src/images/akame.svg`, a vector trace of the anime character Akame (*Akame ga Kill!*) whose source raster is `src/images/profile.png`.** It is not original artwork and must **not** be carried over.
- [ ] **INTRO-02** Skip button label: `Skip →` (193) [CHROME]. The behaviour must be kept: the intro can be skipped.
- [ ] **INTRO-03** Behaviour: plays only once per browser session (`sessionStorage` key `hasVisitedSite`). Auto-completes after 4000 ms. (The brief requires the new intro to be under 3 s.)
- Note: today **all** content is hidden until the intro finishes (`showMainContent` in App.tsx). The brief forbids this for the rebuild.

---

## 3. Navbar (`components/Navbar.tsx`)

- [ ] **NAV-01** Items, in order (label → target) (7-12):
  - `Home` → `#introduction`
  - `Experience` → `#work`
  - `Projects` → `#projects`
  - `Interests` → `#interests`
- [ ] **NAV-02** Behaviour: clicking smooth-scrolls to the section (no URL change). The active section is highlighted through IntersectionObserver. The bar is hidden until the page has scrolled more than 100 px.
- [ ] **NAV-03** Mobile (≤768px): hamburger button `aria-label="open drawer"` (100) opens a left drawer with the same 4 items, a close (X) button with no label, and a theme toggle. The centered brand text `ET` (108) appears in the mobile bar only. [CHROME]
- [ ] **NAV-04** Theme toggle (dark/light), sun/moon icon button, **no aria-label** (152-165, 217-225; `ThemeContext.tsx`). [AMBIG] Keeping a light mode is the owner's call. Light mode only swaps the MUI palette and body colour while most text is hard-coded white, so it is visibly broken today.

## 4. Fixed social rail (`components/SocialLinks.tsx`, md and up only)

- [ ] **SOC-01** GitHub icon, tooltip `GitHub` → `https://github.com/MakiseKurisuX`, `target="_blank"` (32-35)
- [ ] **SOC-02** LinkedIn icon, tooltip `LinkedIn` → `https://www.linkedin.com/in/ervintanzh`, `target="_blank"` (55-58)
- [ ] **SOC-03** Email icon, tooltip `Email` → `mailto:<EMAIL>`, `target="_blank"` (78-81)
- Note: none of these icon buttons has an aria-label (only the tooltip).

---

## 5. Hero / Introduction (`IntroductionSection.tsx`, wrapper `<div id="introduction">`)

- [ ] **HERO-01** Avatar `src="https://images.alphacoders.com/902/thumb-1920-902852.jpg"`, `alt="Ervin Tan"`, 180x180 circle (98-114). **Artwork problem:** this is a third-party anime wallpaper (1920x1357) of two armoured female characters crossing a spear and a flag, apparently Jeanne d'Arc / Jeanne Alter from the *Fate* franchise. It is **not** a photo of Ervin (so the alt is inaccurate). **Owner decision 2026-12-16: KEEP this Fate image as the avatar.** It is the one exception to the original-artwork rule; keep the `src` and `alt` as they are. An unused real photo of him exists (`src/images/Profile.jpg`, ASSET-06).
- [ ] **HERO-02** Typed, looping headline (TypeAnimation: speed 50, 2000 ms pause after each string, infinite repeat) (140-151). Strings in order:
  1. `Hello, nice to meet you! 👋`
  2. `My name is Ervin.`
  3. `I love eating and listening to J-Pop.`
  4. `And I am a software engineer.`
  - Note: the hero shows the name only inside this animation; there is no static "Ervin Tan" heading. All four lines must be readable without waiting on the animation.
- [ ] **HERO-03** Bio paragraph (171-172), one paragraph:
  `I am currently a Computer Science student at the National University of Singapore, specializing in AI and Software Engineering, and am always looking to learn more!`
- [ ] **HERO-04** Contact line: `Reach out to me at: ` followed by the link text `<EMAIL>` → `mailto:<EMAIL>` (189-201)
- [ ] **HERO-05** CTA button `Download Resume` (download icon) → `href="/documents/Resume.pdf"`, `download="Ervin_Tan_Resume.pdf"` (211-238). Owner decision 2026-12-16: the served PDF is replaced in this branch with the current resume.
- [ ] **HERO-06** Terminal caption: `💻 Try typing a command below` (259) [AMBIG, part chrome]
- [ ] **HERO-07** Interactive terminal (`<Terminal compact />`, 261). See section 6.
- [ ] **HERO-08** Heading: `Tech Stack I've Mastered` (281), with a straight ASCII apostrophe.
- [ ] **HERO-09** Tech stack: 4 categories of chips, each with a logo whose `alt` = the tech name (8-55). Headings are rendered uppercase by CSS; the source text is:
  - [ ] **TECH-L** `Languages`: `Python`, `Java`, `C`, `C++`, `Go`, `SQL (Postgres)`, `JavaScript`, `TypeScript`, `HTML/CSS`
  - [ ] **TECH-F** `Technologies / Frameworks`: `AWS`, `Terraform`, `Docker`, `Datadog`, `Redis`, `React`, `Node.js`, `FastAPI`, `Streamlit`, `Airflow`, `Linux`
  - [ ] **TECH-B** `Libraries`: `pandas`, `NumPy`, `Matplotlib`, `Plotly`, `Playwright`, `BeautifulSoup`, `Selenium`, `Twilio`, `OAuth 2.0`
  - [ ] **TECH-A** `Artificial Intelligence`: `LangChain`, `LangGraph`, `RAG`, `OpenSearch`, `LLMs`, `Hugging Face`, `NLP`, `PyTorch`, `Scikit-learn`
- [ ] **HERO-10** Round scroll-down arrow button (**no label**) that smooth-scrolls to `#work` (384-403) [CHROME; needs an accessible name in the rebuild]

---

## 6. Terminal (`components/Terminal.tsx`)

Window chrome: three traffic-light dots and the title `ervin@portfolio ~ %` (150) [CHROME]. The prompt glyph is `❯` (182, 212).

- [ ] **TERM-01** Initial line: `Welcome to ervin.sh — Type "help" for available commands.` (48)
- [ ] **TERM-02** After `clear`, the history resets to the single line `Terminal cleared. Type "help" for commands.` (66)
- [ ] **TERM-03** Unknown command: `Command not found: ${trimmed}. Type "help" for available commands.` (77), where `${trimmed}` is the lower-cased, trimmed input.
- [ ] **TERM-04** Behaviour: input is trimmed and lower-cased; empty input echoes a prompt line with no output; ArrowUp/ArrowDown recall previous commands; clicking the body focuses the input; the output scrolls (max height 200px in compact mode). The input has **no label**.
- Commands (`COMMANDS`, 5-40). Outputs are verbatim including whitespace. The `about` and `experience` outputs were updated on 2026-12-16 with owner approval and differ from the old source.

- [ ] **TERM-help** (6-12)
```
Available commands:
  about     - Learn about me
  skills    - View my tech stack
  experience - See my work history
  contact   - Get my contact info
  pokemon   - 🎮 A fun secret
  clear     - Clear terminal

Psst: play a song, check my stats,
or start a battle.
```
- [ ] **TERM-about** (13-18)
```
╔══════════════════════════════════════════╗
║  Ervin Tan                               ║
║  Software Engineer                       ║
║  NUS Computer Science (AI + SWE)         ║
║  Singapore Pokémon VGC National Champion ║
╚══════════════════════════════════════════╝
```
- [ ] **TERM-skills** (19-22)
```
> Languages:   Python, Java, C/C++, Go, TypeScript, SQL
> Frameworks:  AWS, Terraform, Docker, React, FastAPI
> AI/ML:       LangChain, LangGraph, RAG, PyTorch, HuggingFace
> Libraries:   pandas, NumPy, Playwright, Selenium
```
- [ ] **TERM-experience** (23-29)
```
[2026]      Visa                 | SWE Intern
[2026]      GovTech Singapore    | SWE Intern
[2025]      GIC Pte. Ltd.        | SWE Intern
[2024-2025] Voltade              | SWE Intern
[2024]      RSAF RAiD            | Data Engineer
[2022-2023] RSAF RAiD            | Innovation Support
[2021]      NCS Group            | Transformation Intern
[2020-2021] Trustwave / Singtel  | Fullstack SWE Intern
```
- [ ] **TERM-contact** (30-32). Plain text, not links. Line 1 is `📧 ` followed by `<EMAIL>`.
```
📧 <EMAIL>
🔗 github.com/MakiseKurisuX
💼 linkedin.com/in/ervintanzh
```
- [ ] **TERM-pokemon** (33-39)
```
⚔️ Singapore VGC National Champion 2025
🏆 Top 8 Singapore Nationals x2
🌏 Represented SG at Honolulu World Championships
🎮 Manager-Emeritus, Snowbelle Blizzards (NPA)

"The same analytical rigor I apply to code,
 I bring to competitive Pokémon." 🐉
```
- [ ] **TERM-clear**: see TERM-02.
- [ ] **TERM-secret** (ADDED 2026-12-16 at the owner's request; not in the old source): unlisted commands `song`, `stats`, `battle`, `sudo`, `sudo hire ervin`. Text lives in `webpage/src/content/extras.ts`; the last lines of TERM-help hint at them.

---

## 7. Work experience (`WorkExperience.tsx`, wrapper `<div id="work">`)

- [ ] **EXP-00** Section heading: `Professional Journey` (180)
- Layout: MUI Timeline, alternating sides on desktop and one-sided at ≤768px, newest first. Each card shows role (h5), company (h6), duration, bullets (the "▶" glyph is [CHROME]) and a row of tech logos (each `alt="Tech Logo"`). The old site showed a duration containing "Current" in green and bold; no entry is current any more.

- [ ] **EXP-08** (ADDED 2026-12-16 at the owner's request, text verbatim from the current resume; not in the old source. Newest, so it goes first): role `Software Engineer Intern` · company `Visa` · duration `May 2026 – Jul. 2026` (en dash)
  - [ ] EXP-08-b1 `Drove the datastore decision for a card-analytics platform, choosing MySQL over StarRocks (OLAP) for consistency across multiple data centers, offsetting slower analytics by pre-aggregating data in daily batches.`
  - [ ] EXP-08-b2 `Performed EDA on a 300-column dataset to map its schema, then built Java batch-ingestion pipelines to pre-aggregate it daily across 10+ markets, and authored reference docs for other engineers and analysts.`
  - [ ] EXP-08-b3 `Integrated an LLM module that auto-generates insights from card data, replacing analysts’ manual workflow and cutting time-to-insight from 20+ mins to under 1 min.`
  - tech logos: none specified by the owner; do not invent a list
- [ ] **EXP-01** (9-26): role `Software Engineer Intern` · company `GovTech Singapore` · duration `Jan. 2026 - Mar. 2026` (hyphen) **(UPDATED 2026-12-16 with owner approval; differs from old source.)**
  - [ ] EXP-01-b1 `Engineered an application integrating Singpass OpenID Connect (OIDC) to automate user identity extraction.`
  - [ ] EXP-01-b2 `Traced authentication events and validated OIDC token exchanges using Datadog and Amazon CloudWatch.`
  - tech logos: TypeScript, Go, AWS, Terraform, OAuth
- [ ] **EXP-02** (27-45): role `Software Engineer Intern` · company `GIC Pte. Ltd.` · duration `May. 2025 - Dec. 2025` (sic: "May." with a period; hyphen)
  - [ ] EXP-02-b1 `Architected an autonomous agent platform using LangGraph and LangChain to power multi-step, multi-tool LLM research pipelines.`
  - [ ] EXP-02-b2 `Orchestrated Apache Airflow DAGs integrated with RAG pipelines and LLM APIs, automating portfolio analysis and report generation.`
  - [ ] EXP-02-b3 `Optimized RAG retrieval accuracy and output reliability by evaluating and implementing advanced chunking strategies and embedding models.`
  - [ ] EXP-02-b4 `Reduced workflow runtime by 75% by refactoring synchronous code into asynchronous Python, accelerating insight delivery for portfolio teams.`
  - tech logos: Python, Airflow, LangChain, Microsoft Azure (**broken image URL**), AWS
- [ ] **EXP-03** (46-61): role `Software Engineer Intern` · company `Voltade` · duration `Dec. 2024 – Jan. 2025` (en dash)
  - [ ] EXP-03-b1 `Generated 1,500+ business leads by engineering a discovery engine utilizing Google Custom Search, LLM APIs, and RAG.`
  - [ ] EXP-03-b2 `Developed and deployed an internal search application to automate the categorization and retrieval of potential SME clients.`
  - tech logos: Python, Selenium, Git, Flask
- [ ] **EXP-04** (62-78): role `Data Engineer` · company `RAiD, Republic of Singapore Air Force` · duration `May 2024 – Aug. 2024` (en dash; "May" with no period)
  - [ ] EXP-04-b1 `Developed a Pipeline for Data Transfer from Data Source to our Database.`
  - [ ] EXP-04-b2 `Labeled and performed data analysis to derive insights from the data.`
  - [ ] EXP-04-b3 `Delivered Data Insights to Superiors and made recommendations on how to better display data.`
  - tech logos: Python, PostgreSQL, pandas, Matplotlib
- [ ] **EXP-05** (79-95): role `Innovation Support Assistant` · company `RAiD, Republic of Singapore Air Force` · duration `Jan. 2022 – Aug. 2023` (en dash)
  - [ ] EXP-05-b1 `Developed Full-Stack Telegram Bot using TypeScript, React, Telegram API, and PostgreSQL.`
  - [ ] EXP-05-b2 `Developed a Telegram Bot using DialogFlow and JavaScript for FAQ purposes.`
  - [ ] EXP-05-b3 `Built a webpage using React & Material-UI for an internal innovation promotion campaign.`
  - tech logos: React, Node.js, PostgreSQL, Docker
- [ ] **EXP-06** (96-110): role `Transformation Office Intern` · company `NCS Group, Singtel` · duration `Mar. 2021 – Jul. 2021` (en dash)
  - [ ] EXP-06-b1 `Developed applications using OutSystems to improve internal workflow.`
  - [ ] EXP-06-b2 `Built pipelines using Microsoft Power Automate to automate workflows, cutting down standup actions by 15%.`
  - [ ] EXP-06-b3 `Communicated with higher-ups to propose workflow improvements.`
  - tech logos: Python, Docker
- [ ] **EXP-07** (111-129): role `Fullstack Software Engineer Intern` · company `Trustwave, Singtel` · duration `Sep. 2020 – Feb. 2021` (en dash)
  - [ ] EXP-07-b1 `Awarded Singtel Cyber Security Cadet Scholarship.`
  - [ ] EXP-07-b2 `Engineered efficient data pipelines using Apache Spark to optimize the processing of 10M+ records.`
  - [ ] EXP-07-b3 `Designed and implemented interactive data visualization dashboards using D3.js, React, and TypeScript to improve data accessibility.`
  - [ ] EXP-07-b4 `Developed complex GraphQL schemas to extract and aggregate data from ArangoDB and MongoDB.`
  - tech logos: React, Python, TypeScript, Node.js, Git

[AMBIG] The per-job tech logos are third-party trademarks with no text equivalent (alt is "Tech Logo"). The rebuild must keep the information; whether it shows logos or text labels (names as derived above) is a design call for the owner. Each entry also has a `logo` (company logo) field that is **never rendered** (see DEAD-03).

---

## 8. Projects (`ProjectSection.tsx`, wrapper `<div id="projects">`)

- [ ] **PROJ-00** Section heading: `Featured Projects` (74)
- Each card is one link as a whole (CardActionArea `href`, `target="_blank"`, no `rel`). It contains the image (`alt` = title), the title, the description and tech logos (`alt="Tech Logo"`). Projects have no dates.
- [ ] **PROJ-01** (8-19): title `MindConnect` · description `Mental Health Application for Students` · image `src/images/AppIcon.png` · link `https://github.com/MakiseKurisuX/MindConnect` · tech logos: React Native, TypeScript, Node.js, Firebase
- [ ] **PROJ-02** (20-31): title `Project Crisis` · description `Adversarial Machine Learning CTF` · image `src/images/Thumbnail.jpg` · link `https://github.com/MakiseKurisuX/CTF-Crisis` · tech logos: Python, scikit-learn, Flask, Docker
- [ ] **PROJ-03** **(ADDED 2026-12-16 at the owner's request; text from the resume.)** Shown first. title `Pokémon VGC Self-Play Agent` · description `Built a self-play RL agent for competitive Pokémon doubles (VGC) that reached top 10 on Showdown's Bo3 ladder.` · image `src/images/PokemonChampions.webp` (official Pokémon Champions logo, owner's choice) · no link, by the owner's decision · tech: Python, PyTorch, Rust

---

## 9. Interests (`InterestsSection.tsx`, wrapper `<div id="interests">`)

- [ ] **INT-00** Section heading: `Beyond Code` (46)
- [ ] **INT-01** Image `src="https://upload.wikimedia.org/wikipedia/en/e/e8/Pok%C3%A9mon_World_Championships_logo.png"`, `alt="Pokemon VGC"` (no accent) (89-102). [AMBIG] Third-party trademark logo; the brief says "no existing… logos". Owner decision.
- [ ] **INT-02** Sub-heading: `Pokémon VGC Champion` (114)
- [ ] **INT-03** Paragraph 1 (127-129):
  `Since early 2021, I returned to playing VGC at a high level. Ever since returning, I have gotten Top 8 at the Singapore Nationals twice and won Singapore Nationals last year, representing Singapore at the Honolulu World Championships.`
- [ ] **INT-04** Paragraph 2 (131-133), after a double `<br />`:
  `Outside of the primary competitions, I am also an active contributor to VGC's 'draft league' scene, where I frequently manage in these draft leagues. Currently, I am Manager-Emeritus of the Snowbelle Blizzards in the prestigious NPA (National Pokemon Association) draft league.`
  (Straight ASCII quotes; "Pokemon" without an accent here.)
- [ ] **INT-05** Sub-heading: `Articles & Achievements` (145)
- [ ] **INT-06** `A collection of the various teams and articles I have written over my several years of playing VGC.` (158)
- [ ] **INT-07** Link `🏆 Top 16, Victory Road Spring Qualifier` → `https://www.smogon.com/forums/threads/the-gunner-turtle-and-the-dragonic-shark-top-16-victory-road-qualifier-4.3685528/` (new tab) (163-187)
- [ ] **INT-08** Link `📝 Smogon VGC Player League Report` → `https://www.smogon.com/forums/threads/new-blood-smogon-vgc-pl-report.3690004/` (new tab) (191-215)
- [ ] **INT-09** (ADDED 2026-12-16 at the owner's request, like INT-10 and INT-11) Sub-heading: `What I'm Listening To`
- [ ] **INT-10** The owner's three YouTube picks, played in rotation: `j9Sn1nFGQQ8` `Color Your Night` · `H6Iq0Mh0tEY` `Roaris` · `Fu2Oa7KVzQ8` `雪唄 (yukiuta)`
- [ ] **INT-11** Sub-heading: `Character Stats`. A joke chart, levels 1 to 5: `Python` `Karaoke` `Prediction` `Caffeine` `Sleep`

---

## 10. Footer (`components/Footer.tsx`)

- [ ] **FTR-01** GitHub icon, tooltip `GitHub` → `https://github.com/MakiseKurisuX`, new tab (41-56)
- [ ] **FTR-02** LinkedIn icon, tooltip `LinkedIn` → `https://www.linkedin.com/in/ervintanzh`, new tab (60-75)
- [ ] **FTR-03** Email icon, tooltip `Email` → `mailto:<EMAIL>`, same tab (79-93)
- [ ] **FTR-04** `© {current year} Ervin Tan`, with the year computed at runtime, e.g. `© 2026 Ervin Tan` (106)

## 10b. Decorative chrome (not content)

- **DEC-01** Dividers (`NeonDivider.tsx`): `⋯` after intro, `〰` after work, `</>` after projects (the `❖` variant is unused).
- **DEC-02** Scroll progress bar (`ScrollProgressIndicator.tsx`).
- **DEC-03** Floating translucent shapes (`FloatingElements.tsx`).
- **DEC-04** Vanta NET background, mouse-reactive, density grows with scroll (`DynamicBackground.tsx`).
- **DEC-05** Body noise overlay (`index.css:16-28`).
- **DEC-06** Glassmorphism cards with a cursor-follow glow (`GlassmorphismCard.tsx`).

---

## 11. Links and remote resources

Status: plain GET from curl with a generic user agent on 2026-12-16, re-checked in a real browser where curl was blocked.

### 11a. User-clickable links

| ID | Label / where | URL | Behaviour | Status |
|---|---|---|---|---|
| L-01 | Rail + footer: GitHub | `https://github.com/MakiseKurisuX` | new tab | 200 |
| L-02 | Rail + footer: LinkedIn | `https://www.linkedin.com/in/ervintanzh` | new tab | 999 (LinkedIn bot block). **Unverifiable**, not broken |
| L-03 | Hero link, rail, footer: Email | `mailto:<EMAIL>` | mail client | not testable (mailto, nothing sent) |
| L-04 | Hero `Download Resume` | `/documents/Resume.pdf` (saved as `Ervin_Tan_Resume.pdf`) | download | 200 application/pdf on the live site, 133,020 B |
| L-05 | MindConnect card | `https://github.com/MakiseKurisuX/MindConnect` | new tab | 200 |
| L-06 | Project Crisis card | `https://github.com/MakiseKurisuX/CTF-Crisis` | new tab | 200 |
| L-07 | `🏆 Top 16, Victory Road Spring Qualifier` | smogon …3685528/ (INT-07) | new tab | curl gets a JS bot challenge. In a browser it loads "Team Report - The Gunner Turtle and The Dragonic Shark (Top 16 Victory Road Qualifier 4)". **OK** |
| L-08 | `📝 Smogon VGC Player League Report` | smogon …3690004/ (INT-08) | new tab | In a browser it loads "Team Report - New Blood (Smogon VGC PL Report)". **OK** |
| L-09 | Nav | `#introduction` `#work` `#projects` `#interests` | smooth scroll | internal |
| L-10 | og:url | `https://makisekurisux.github.io/` | meta | 200 |

### 11b. Hot-linked images

| ID | Used for | URL | Status |
|---|---|---|---|
| L-I01 | Hero avatar | `https://images.alphacoders.com/902/thumb-1920-902852.jpg` | 200. Copyrighted anime wallpaper (HERO-01) |
| L-I02 | Interests | `https://upload.wikimedia.org/wikipedia/en/e/e8/Pok%C3%A9mon_World_Championships_logo.png` | 200 |
| L-I03 | GIC row: Azure | `https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Microsoft_Azure_Logo.svg/2560px-Microsoft_Azure_Logo.svg.png` | **400, BROKEN** (also fails in a browser) |
| L-I04 | Chip: Redis | `https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Logo-redis.svg/1280px-Logo-redis.svg.png` | **404, BROKEN** |
| L-I05 | Chip: OpenSearch | `https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/OpenSearch_S_logo.svg/2048px-OpenSearch_S_logo.svg.png` | **400, BROKEN** |
| L-I06..11 | Unrendered company logos (DEAD-03) | GovTech opengovasia.com (403), GIC gic.com.sg (200), Voltade mycareersfuture (200), RAiD defence.gov.sg (no response), NCS magnolia-cms.com (406 to curl, OK in a browser), Trustwave Singtel wikimedia 2560px thumb (400) | n/a, not visible |

All other tech logos return **200**. These are the wikimedia Python, Java, C, C++, Go, PostgreSQL, JavaScript, TypeScript, HTML5, AWS, Terraform, Docker, Datadog, React, Node.js, Airflow, Tux, pandas, NumPy, Matplotlib, Plotly, Playwright (960px thumb), PyPI (3840px thumb, used for "BeautifulSoup"), Selenium, Twilio (1280px thumb), OAuth, ChatGPT ("LLMs"), PyTorch, scikit-learn, Git and Flask logos, plus worldvectorlogo FastAPI and React Native, streamlit.io, the GitHub avatar u/126733545 ("LangChain"/"LangGraph"), flaticon 2920349 ("RAG") and 3655512 ("NLP"), huggingface.co and firebase.google.com. The exact URLs are in the source files at the lines cited.

Head resources: Google Fonts 200, three.js r121 200, vanta@latest 200.

---

## 12. Assets in the repo

| ID | Path | Dimensions | Size | Used? | Depicts |
|---|---|---|---|---|---|
| ASSET-01 | `webpage/src/images/AppIcon.png` | 220x222 | 9,777 B | **Yes**, MindConnect card (inlined as a data URI because it is under 10 KB) | Rounded-square icon: green heart and rays on white (MindConnect's own logo) |
| ASSET-02 | `webpage/src/images/Thumbnail.jpg` | 400x300 | 159,904 B | **Yes**, Project Crisis card | Blue glowing head silhouette, hexagons, text "PROJEKT CRISIS / MACHINE LEARNING CYBER RANGE" (the image says "PROJEKT", the site says "Project"; fix neither) |
| ASSET-03 | `webpage/public/documents/Resume.pdf` | 1 page | 133,020 B | **Yes**, download target | Replaced in this branch on 2026-12-16 with the owner's current resume (the size here is the old file's) |
| ASSET-04 | `webpage/public/favicon.ico` | 48/32/16 | 15,406 B | **Yes**, favicon | Tiny crop of an illustrated/CG dark-haired character with a raised hand. Third-party art, unidentified. **Artwork concern** |
| ASSET-05 | `webpage/public/logo192.png`, `logo512.png` | 192², 512² | 5,347 / 9,664 B | Yes, touch icon, manifest, og:image, twitter:image | Default CRA React logo |
| ASSET-06 | `webpage/src/images/Profile.jpg` | 2463x2567 | 1,397,037 B | **No** | Real photo of Ervin at a Pokémon tournament (glasses, tan polo, lanyard) |
| ASSET-07 | `webpage/src/images/profile.png` | 750x553 | 276,169 B | **No** | Anime still of Akame (*Akame ga Kill!*). Copyrighted |
| ASSET-08 | `webpage/src/images/akame.svg` | 750x553 | 8,054 B | Not imported, **but its path data is inlined in the rendered intro** (SVGDrawingAnimation.tsx:93,107,121,129) | Vector trace of ASSET-07. Do not reuse |
| ASSET-09 | `webpage/src/documents/Resume.pdf` | 1 page | 105,787 B | **No** | Even older resume (mid-2025). **Different file** from ASSET-03 (MD5 b8b08094… vs 50b201b4…) |
| ASSET-10 | `webpage/public/noise.svg` | 200x200 | 331 B | No | Noise texture |
| ASSET-11 | `webpage/src/logo.svg` | | 2,632 B | No | CRA React logo |

---

## 13. Behaviours whose loss would be a content loss

- [ ] **BEH-01** One-page section nav (NAV-01) with active highlight and the mobile drawer.
- [ ] **BEH-02** URL-hash deep links: `App.tsx` `ScrollToSection` scrolls to `location.hash` on load, so `/#work` etc. must keep working.
- [ ] **BEH-03** The interactive terminal: 6 commands, the not-found message and the history keys (section 6).
- [ ] **BEH-04** Resume download with the filename `Ervin_Tan_Resume.pdf`.
- [ ] **BEH-05** Skippable intro that plays once per session.
- [ ] **BEH-06** The 4 typed headline strings (content); the typing is style.
- [ ] **BEH-07** Scroll-down button to `#work`.
- [ ] **BEH-08** Light/dark toggle. [AMBIG]
- [ ] **BEH-09** 404 → home redirect.
- [ ] **BEH-10** `GitHub` / `LinkedIn` / `Email` tooltips on the icon links.

---

## 14. In code but NOT rendered: do not resurrect

- **DEAD-01** `src/InterestsSectionNew.tsx`: an unimported older duplicate of Interests. Same text, different styling.
- **DEAD-02** `src/components/ParticleExplosion.tsx`: click particle burst, unimported.
- **DEAD-03** The `logo` (company logo) field of all 7 experience entries is never rendered.
- **DEAD-04** Unused files: `src/images/Profile.jpg`, `src/images/profile.png`, `src/images/akame.svg`, `src/logo.svg`, `src/documents/Resume.pdf`, `public/noise.svg`.
- **DEAD-05** `src/App.css` (not imported), `src/App.test.tsx` (stale "learn react" test), `reportWebVitals.ts`, `setupTests.ts`, `declaration.d.ts`, `fullpage.d.ts`, `react-scroll.d.ts`.
- **DEAD-06** The NeonDivider `diamond` variant `❖` (used by the committed version, not by the baseline).
- **DEAD-07** index.css `@keyframes float`, `.font-mono` and `.content-overlay` are unused.
- **DEAD-08** Unused dependencies: `fullpage.js`, `gsap`, `react-scroll`, npm `three`/`vanta` (the CDN copies are what is used), tailwind/postcss (no config), `gh-pages` (superseded by the Action).
- No commented-out JSX content exists.

---

## 15. Committed (`c4a8650`, live) vs uncommitted baseline: user-visible differences

The texts of experience, projects and interests are **identical** in both. The differences are:

| # | Area | Committed / live | Uncommitted baseline |
|---|---|---|---|
| D-01 | `<title>` | `Ervin Tan - Software Engineer` | META-01 |
| D-02 | meta description | `Ervin Tan - Software Engineer & AI Enthusiast` | META-02 |
| D-03 | og:url | `https://makisekurisuX.github.io/` (capital X) | `https://makisekurisux.github.io/` |
| D-04 | OG title/description/image, Twitter tags | absent | added |
| D-05 | theme-color | `#000000` | `#0a0a0a` |
| D-06 | Fonts | Poppins | Inter + Anonymous Pro |
| D-07 | Hero email | plain text, obfuscated as `<user> [at] gmail [dot] com`, not a link | mailto link with the plain address |
| D-08 | Terminal + caption | absent | added |
| D-09 | Tech stack | logo tile grid with captions | chips; same 4 categories, same 38 items, same order |
| D-10 | Footer | absent | added |
| D-11 | Light/dark toggle | absent | added |
| D-12 | Intro | always plays 4 s, no Skip | `Skip →` button and once per session |
| D-13 | Dividers | `❖` ×3 | `⋯`, `〰`, `</>` |
| D-14 | "Current" date | normal colour | green, bold |
| D-15 | Nav | no active highlight | active highlight |
| D-16 | Interests sub-heading | white | gold |

---

## 16. Technical facts for the rebuild

- **TECH-01 Framework:** Create React App 5 (`react-scripts 5.0.1`), React 19, TypeScript 4.9, MUI 6 (+ @mui/lab Timeline), framer-motion 12, react-type-animation, react-router-dom 7 (only `BrowserRouter` + `useLocation` for hash scrolling; no routes). Vanta/three are loaded via CDN `<script>` (`window.VANTA`).
- **TECH-02 Hosting:** GitHub **user** site, repo `MakiseKurisuX/makisekurisux.github.io`, served at the root `https://makisekurisux.github.io/`. `package.json` `"homepage": "https://makisekurisux.github.io"`, so the basename is `/` and `PUBLIC_URL` is empty. No CNAME.
- **TECH-03 Deploy:** `.github/workflows/deploy.yml`. On push to `main` touching `webpage/**` or `.github/workflows/**` it uses Node 20, runs `npm ci` and `npm run build` in `webpage/`, then `JamesIves/github-pages-deploy-action@v4` publishes `webpage/build` to `gh-pages`. **Any push to main deploys.** CI builds with `CI=true`, so ESLint warnings fail the build.
- **TECH-04 Resume:** `webpage/public/documents/Resume.pdf` is served at `/documents/Resume.pdf` and copied as-is into `build/`. `src/documents/Resume.pdf` is a different, older, unused file.
- **TECH-05 Images:** the two project images are imported from `src/images/` (hashed to `/static/media/`; AppIcon is inlined). Everything else is hot-linked from third-party hosts, and 3 visible ones are broken (11b).
- **TECH-06 404:** `public/404.html` meta-refreshes to `/`.
- **TECH-07 Commands:** `npm start` (port 3000), `npm run build`.
- **TECH-08 Baseline a11y gaps not to copy:** unnamed icon buttons (theme, scroll-down, drawer close, social icons); unlabeled terminal input; avatar alt "Ervin Tan" on an image that isn't him; `alt="Tech Logo"`; new-tab links without `rel`; no `prefers-reduced-motion` handling; all content hidden until the 4 s intro ends.
- **TECH-09:** No text addressed to an AI was found in any file.
