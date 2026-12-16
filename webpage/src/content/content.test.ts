/**
 * Verifies src/content/*.ts and public/index.html against CONTENT.md, character for character.
 * Run: npm test   (from webpage/)
 */
import fs from 'fs';
import path from 'path';
import * as C from './index';

const ROOT = path.resolve(__dirname, '../../..');
const md = fs.readFileSync(path.join(ROOT, 'CONTENT.md'), 'utf8').replace(/\r\n/g, '\n').split('<EMAIL>').join(C.EMAIL);
const lines = md.split('\n');
const lineOf = (id: string) => {
  const i = lines.findIndex((l) => l.includes(`**${id}**`) || new RegExp(`- \\[ \\] ${id} `).test(l));
  if (i < 0) throw new Error(`CONTENT.md has no ${id}`);
  return i;
};
const spans = (id: string) => [...lines[lineOf(id)].matchAll(/`([^`]*)`/g)].map((m) => m[1]);
const following = (id: string, n: number) => lines.slice(lineOf(id) + 1, lineOf(id) + 1 + n).flatMap((l) => [...l.matchAll(/`([^`]*)`/g)].map((m) => m[1]));
const block = (id: string) => { const i = lineOf(id) + 1; expect(lines[i]).toBe('```'); const j = lines.indexOf('```', i + 1); return lines.slice(i + 1, j).join('\n'); };
const strip = (s: string, attr: string) => s.replace(new RegExp(`^${attr}="`), '').replace(/"$/, '');

test('site, nav, social, opening', () => {
  expect(C.NAV.map((n) => [n.label, n.href])).toEqual([['Home', '#introduction'], ['Experience', '#work'], ['Projects', '#projects'], ['Interests', '#interests']]);
  for (const [id, i] of [['SOC-01', 0], ['SOC-02', 1], ['SOC-03', 2], ['FTR-01', 0], ['FTR-02', 1], ['FTR-03', 2]] as const) {
    expect(C.SOCIAL[i].label).toBe(spans(id)[0]);
    expect(C.SOCIAL[i].href).toBe(spans(id)[1]);
  }
  expect(C.SKIP_LABEL).toBe(spans('INTRO-02')[0]);
  expect(md).toContain(`sessionStorage\` key \`${C.OPENING_SESSION_KEY}\``);
});

test('hero', () => {
  expect(C.AVATAR.src).toBe(strip(spans('HERO-01')[0], 'src'));
  expect(C.AVATAR.alt).toBe(strip(spans('HERO-01')[1], 'alt'));
  expect(C.HERO_LINES).toEqual(following('HERO-02', 4));
  expect(C.BIO).toBe(following('HERO-03', 1)[0]);
  expect(C.REACH_LABEL).toBe(spans('HERO-04')[0]);
  expect(spans('HERO-04')[1]).toBe(C.EMAIL);
  expect(C.RESUME).toEqual({ label: spans('HERO-05')[0], href: strip(spans('HERO-05')[1], 'href'), download: strip(spans('HERO-05')[2], 'download') });
});

test('terminal', () => {
  expect(C.TERMINAL_CAPTION).toBe(spans('HERO-06')[0]);
  expect(C.TERMINAL_WELCOME).toBe(spans('TERM-01')[0]);
  expect(C.TERMINAL_CLEARED).toBe(spans('TERM-02')[1]);
  expect(C.terminalNotFound('xyz')).toBe(spans('TERM-03')[0].replace('${trimmed}', 'xyz'));
  for (const k of ['help', 'about', 'skills', 'experience', 'contact', 'pokemon']) expect(C.TERMINAL_COMMANDS[k]).toBe(block(`TERM-${k}`));
  expect(Object.keys(C.TERMINAL_COMMANDS).sort()).toEqual(['about', 'contact', 'experience', 'help', 'pokemon', 'skills']);
  expect(md).toContain(`the title \`${C.TERMINAL_TITLE}\``);
  expect(md).toContain(`prompt glyph is \`${C.TERMINAL_PROMPT}\``);
});

test('tech stack', () => {
  expect(C.TECH_HEADING).toBe(spans('HERO-08')[0]);
  ['TECH-L', 'TECH-F', 'TECH-B', 'TECH-A'].forEach((id, i) => {
    expect(C.TECH_STACK[i].title).toBe(spans(id)[0]);
    expect(C.TECH_STACK[i].items).toEqual(spans(id).slice(1));
  });
});

test('experience', () => {
  expect(C.EXPERIENCE_HEADING).toBe(spans('EXP-00')[0]);
  const ids = ['EXP-08', 'EXP-01', 'EXP-02', 'EXP-03', 'EXP-04', 'EXP-05', 'EXP-06', 'EXP-07'];
  expect(C.JOBS.map((j) => j.id)).toEqual(ids);
  for (const j of C.JOBS) {
    const [role, company, duration] = spans(j.id);
    expect([j.role, j.company, j.duration]).toEqual([role, company, duration]);
    const bullets = lines.filter((l) => l.startsWith(`  - [ ] ${j.id}-b`)).map((l) => l.match(/`([^`]*)`/)![1]);
    expect(j.bullets).toEqual(bullets);
    for (const t of j.tech) expect(C.TECH_LOGOS).toHaveProperty([t]);
  }
});

test('projects', () => {
  expect(C.PROJECTS_HEADING).toBe(spans('PROJ-00')[0]);
  expect(C.PROJECTS.map((p) => p.id)).toEqual(['PROJ-03', 'PROJ-01', 'PROJ-02']);
  const bot = C.PROJECTS[0];
  expect([bot.title, bot.description, bot.link, bot.imageAlt]).toEqual([...spans('PROJ-03').slice(0, 2), undefined, spans('PROJ-03')[0]]);
  for (const t of bot.tech) { expect(lines[lineOf('PROJ-03')]).toContain(t); expect(C.TECH_LOGOS).toHaveProperty([t]); }
  ['PROJ-01', 'PROJ-02'].forEach((id) => {
    const s = spans(id);
    const p = C.PROJECTS.find((x) => x.id === id)!;
    expect([p.title, p.description, p.link, p.imageAlt]).toEqual([s[0], s[1], s[3], s[0]]);
    for (const t of p.tech) { expect(lines[lineOf(id)]).toContain(t); expect(C.TECH_LOGOS).toHaveProperty([t]); }
  });
});

test('interests and footer', () => {
  expect(C.INTERESTS_HEADING).toBe(spans('INT-00')[0]);
  expect(C.VGC_IMAGE).toEqual({ src: strip(spans('INT-01')[0], 'src'), alt: strip(spans('INT-01')[1], 'alt') });
  expect(C.VGC_HEADING).toBe(spans('INT-02')[0]);
  expect(C.VGC_PARAGRAPHS).toEqual([following('INT-03', 1)[0], following('INT-04', 1)[0]]);
  expect(C.ARTICLES_HEADING).toBe(spans('INT-05')[0]);
  expect(C.ARTICLES_INTRO).toBe(spans('INT-06')[0]);
  expect(C.ARTICLES).toEqual(['INT-07', 'INT-08'].map((id) => ({ label: spans(id)[0], href: spans(id)[1] })));
  expect(C.SONGS_HEADING).toBe(spans('INT-09')[0]);
  expect(C.TRACKS.flatMap((t) => [t.id, t.title])).toEqual(spans('INT-10'));
  expect([C.STATS_HEADING, ...C.STATS.map((s) => s.label)]).toEqual(spans('INT-11'));
  for (const s of C.STATS) expect(s.level >= 1 && s.level <= C.STAT_MAX).toBe(true);
  expect(Object.keys(C.TERMINAL_SECRETS)).toEqual(spans('TERM-secret').slice(0, 5));
  expect(C.copyright(2026)).toBe(spans('FTR-04')[1]);
});

test('document head (public/index.html)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'webpage/public/index.html'), 'utf8');
  const meta = (attr: string, key: string) => { const m = html.match(new RegExp(`<meta ${attr}="${key}"\\s+content="([^"]*)"`)); return m && m[1]; };
  expect(html.match(/<title>([^<]*)<\/title>/)![1]).toBe(spans('META-01')[1]);
  expect(meta('name', 'description')).toBe(spans('META-02')[1]);
  expect(meta('property', 'og:type')).toBe(spans('META-03')[1]);
  expect(meta('property', 'og:url')).toBe(spans('META-04')[1]);
  expect(meta('property', 'og:title')).toBe(spans('META-05')[1]);
  expect(meta('property', 'og:description')).toBe(spans('META-06')[1]);
  expect(meta('property', 'og:image')).toBe(spans('META-07')[1]);
  expect(meta('name', 'twitter:card')).toBe(spans('META-08')[1]);
  expect(meta('name', 'twitter:title')).toBe(spans('META-09')[1]);
  expect(meta('name', 'twitter:description')).toBe(spans('META-10')[1]);
  expect(meta('name', 'twitter:image')).toBe(spans('META-11')[1]);
  expect(meta('name', 'theme-color')).toBe(spans('META-12')[1]);
  expect(html).toContain('<html lang="en"');
  expect(html).toContain(spans('META-13')[0].replace(/>$/, ''));
  expect(html).toContain('<link rel="apple-touch-icon" href="%PUBLIC_URL%/logo192.png"');
  expect(html).toContain('<link rel="manifest" href="%PUBLIC_URL%/manifest.json"');
  expect(html).toContain(`<noscript>${spans('META-14')[1]}</noscript>`);
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'webpage/public/manifest.json'), 'utf8'));
  expect([manifest.short_name, manifest.name]).toEqual(['React App', 'Create React App Sample']);
  expect(fs.readFileSync(path.join(ROOT, 'webpage/public/404.html'), 'utf8')).toContain(spans('META-19')[1]);
});
