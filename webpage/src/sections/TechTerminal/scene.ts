/* The void deck shot: under an HDB block at night. A low beamed ceiling with fluorescent tubes (a few dead),
   square pillars, the letterbox bank in shadow, a stone table on polished tiles. The terminal is the light source
   that matters: everything near it is rim-lit from below.
   Plates are built once (module-level functions) and placed by TechTerminal.css. Every fill is a tone. */

import { Painter } from '../../foundation/art/painter';
import { Pt, ink, poly, quad, rect, ellipse, rng, lerp } from '../../foundation/art/ink';

/** class on dead tubes (and their halos/reflections): they catch on when the terminal is first used */
export const DEAD = 'sec-tech__dead';
export const DEAD_HALO = 'sec-tech__dead-halo';

/* ------------------------------------------------------------------ ceiling (1600 x 420, anchored top) */
const VP: Pt = [800, 660];
const FAR = 336;
/** a point on the ceiling plane: x0 is the lateral position at the near edge (y = 0) */
const C = (x0: number, y: number): Pt => [VP[0] + (x0 - VP[0]) * (VP[1] - y) / VP[1], y];
const sAt = (y: number) => (VP[1] - y) / VP[1];

export function ceilingPlate(): string {
  const p = new Painter();
  const r = rng(12);
  // slab underside; the far edge drops into the deck's darkness
  p.fill('deep', rect(-40, -40, 1680, 500));
  p.fill('body', poly([C(-1400, -20), C(3000, -20), C(3000, FAR), C(-1400, FAR)]));

  // transverse beams, closer together as they recede
  const ys = [-20, 96, 176, 232, 272, 300, 320, FAR];
  const beams: string[] = [], beamLit: string[] = [], beamInk: string[] = [];
  ys.forEach((y, i) => {
    if (i === 0) return;
    const h = 30 * sAt(y);
    beams.push(poly([C(-1400, y - h), C(3000, y - h), C(3000, y), C(-1400, y)]));
    beamLit.push(poly([C(-1400, y - h * 0.28), C(3000, y - h * 0.28), C(3000, y), C(-1400, y)]));
    beamInk.push(ink([C(-1400, y), C(800, y), C(3000, y)], 2, 6 * sAt(y), 2, 3));
  });

  // tubes: one row per bay, four across; the halo is a hard-edged pool of light on the slab
  const cols = [-260, 470, 1130, 1860];
  const deadAt = new Set(['1:2', '3:0', '2:3', '4:1']);
  const halo: string[] = [], haloDead: string[] = [], housing: string[] = [], tube: string[] = [], tubeDead: string[] = [];
  for (let i = 0; i < ys.length - 2; i++) {
    const y = lerp(ys[i], ys[i + 1], 0.55);
    const s = sAt(y), len = 300, th = 13 * s;
    cols.forEach((x0, k) => {
      const dead = deadAt.has(`${i}:${k}`);
      const a = C(x0, y), b = C(x0 + len, y);
      const hx = 90 * s, hy = 34 * s;
      const pool = poly([[a[0] - hx, y - hy], [b[0] + hx, y - hy], [b[0] + hx * 0.6, y + hy * 0.9], [a[0] - hx * 0.6, y + hy * 0.9]]);
      (dead ? haloDead : halo).push(pool);
      housing.push(rect(a[0] - 6 * s, y - th / 2 - 4 * s, b[0] - a[0] + 12 * s, th + 8 * s));
      (dead ? tubeDead : tube).push(rect(a[0], y - th / 2 + 2 * s, b[0] - a[0], th - 2 * s));
    });
  }
  // longitudinal beams converging on the vanishing point, between the tube columns
  const lon: string[] = [], lonLit: string[] = [];
  for (const x0 of [-700, 130, 800, 1470, 2300]) {
    const w = 70;
    lon.push(quad(C(x0 - w / 2, -20), C(x0 + w / 2, -20), C(x0 + w / 2, FAR), C(x0 - w / 2, FAR)));
    const side = x0 < 800 ? 1 : -1;
    lonLit.push(quad(C(x0 + side * w / 2, -20), C(x0 + side * (w / 2 - 14), -20), C(x0 + side * (w / 2 - 14), FAR), C(x0 + side * w / 2, FAR)));
  }
  p.fill('mid', halo, 0.9).fill('mid', haloDead, 0.9, DEAD_HALO);
  p.fill('mid', lon).fill('lit', lonLit, 0.55);
  p.fill('mid', beams).fill('lit', beamLit, 0.7).fill('ink', beamInk);
  p.fill('ink', housing).fill('corridor', tube).fill('mid', tubeDead, 1, DEAD);

  // a cable tray and a conduit run along one beam, sagging conduit to a junction box
  p.fill('ink', [
    ink([C(330, -20), C(330, 150), C(330, FAR)], 9, 5, 2, 3),
    ink([C(360, -20), C(352, 120), C(345, FAR)], 4, 3, 1, 3),
  ]);
  const jb = C(350, 150);
  p.fill('ink', rect(jb[0] - 16, jb[1] - 6, 30, 22)).fill('lit', rect(jb[0] - 14, jb[1] + 12, 26, 3), 0.8);
  // sprinkler heads: little ink drops along the bays
  const heads: string[] = [];
  for (let i = 1; i < 6; i++) { const q = C(lerp(-900, 2500, r()), lerp(ys[i], ys[i + 1], 0.2)); heads.push(rect(q[0] - 2, q[1], 4, 9 * sAt(q[1])), ellipse(q[0], q[1] + 10 * sAt(q[1]), 5 * sAt(q[1]), 2.5 * sAt(q[1]), 8)); }
  p.fill('ink', heads);
  // far edge: heavy ink lip where the ceiling meets the dark
  p.fill('ink', ink([[-40, FAR], [800, FAR], [1640, FAR]], 6, 8, 6, 2));
  return p.toString();
}

/* ------------------------------------------------------------------ pillar (100 x 1000, stretched to the frame) */
function pillar(rimSide: 'left' | 'right'): string {
  const p = new Painter();
  const L = rimSide === 'left';
  const X = (u: number) => (L ? u : 100 - u);
  const band = (u0: number, u1: number) => { const a = X(u0), b = X(u1); return rect(Math.min(a, b), -10, Math.abs(b - a), 1020); };
  p.fill('body', band(0, 100));
  p.fill('mid', band(10, 34), 0.9);
  p.fill('deep', band(58, 100));
  p.fill('ink', band(84, 100), 0.7);
  p.fill('lit', band(0, 8)).fill('rim', band(8, 10), 0.8);
  // tiled dado: lower third, a ledge and joints
  const joints: string[] = [];
  for (let y = 720; y < 960; y += 48) joints.push(rect(-5, y, 110, 1.5));
  p.fill('deep', joints, 0.7);
  p.fill('ink', rect(-5, 700, 110, 6)).fill('lit', rect(-5, 706, 110, 2), 0.6);
  // skirting
  p.fill('ink', rect(-5, 962, 110, 40));
  // edges: heavier at the base
  p.fill('ink', [poly([[0, -10], [3, -10], [5, 1010], [0, 1010]]), poly([[100, -10], [97, -10], [95, 1010], [100, 1010]])]);
  return p.toString();
}
export const pillarRimLeft = () => pillar('left');
export const pillarRimRight = () => pillar('right');

/** hose-reel cabinet on a pillar (60 x 90): the shot's hot accent */
export function hoseReel(): string {
  const p = new Painter();
  p.fill('ink', rect(2, 2, 56, 86));
  p.fill('accent', rect(6, 6, 46, 78));
  p.fill('deep', rect(40, 6, 12, 78), 0.55);
  p.fill('ink', [rect(10, 12, 30, 34), rect(36, 50, 3, 12)]);
  p.fill('signaloff', ellipse(25, 29, 11, 11, 14));
  p.fill('accent', ellipse(25, 29, 5, 5, 10));
  p.fill('figure', poly([[8, 8], [20, 8], [8, 26]]), 0.35);
  return p.toString();
}

/* ------------------------------------------------------------------ deck: back wall + floor (1600 x 520, anchored bottom) */
const WALL = 210;
const FVP: Pt = [800, 40];
/** a point on the floor: x0 is the lateral position at the wall line */
const F = (x0: number, y: number): Pt => [FVP[0] + (x0 - FVP[0]) * (y - FVP[1]) / (WALL - FVP[1]), y];

export function deckPlate(): string {
  const p = new Painter();
  const r = rng(27);
  // back wall in shadow: dark upper paint, a skirting, lit from the tubes only near the floor
  p.fill('deep', rect(-40, -40, 1680, WALL + 40));
  p.fill('body', rect(-40, WALL - 70, 1680, 70), 0.8);
  p.fill('ink', rect(-40, WALL - 72, 1680, 4)).fill('ink', rect(-40, WALL - 12, 1680, 12));

  // a second letterbox bank on the wall (seen on narrow screens behind the terminal)
  const bx = 600, by = 34, cw = 26, ch = 15, nc = 12, nr = 6;
  p.fill('ink', rect(bx - 8, by - 8, nc * cw + 16, nr * ch + 16));
  const doors: string[] = [], doorsLit: string[] = [], slots: string[] = [];
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
    const x = bx + i * cw, y = by + j * ch;
    (j >= nr - 2 ? doorsLit : doors).push(rect(x + 1.5, y + 1.5, cw - 3, ch - 3));
    slots.push(rect(x + 5, y + 4, cw - 12, 2.2));
  }
  p.fill('body', doors).fill('mid', doorsLit).fill('ink', slots, 0.9);
  // lift lobby opening at the left: lit glass slit, door frames
  p.fill('ink', rect(150, 20, 220, WALL - 20));
  p.fill('glass', rect(178, 44, 70, WALL - 60), 0.28).fill('glass', rect(272, 44, 70, WALL - 60), 0.18);
  p.fill('lit', rect(178, WALL - 18, 164, 4), 0.7);

  // floor: polished tiles in perspective
  p.fill('body', rect(-40, WALL, 1680, 560));
  const lon: string[] = [];
  for (let x0 = -200; x0 <= 1800; x0 += 60) lon.push(ink([F(x0, WALL), F(x0, 560)], 0.6, 1.6, 2.6, 2));
  const tr: string[] = [];
  for (let y = WALL + 14, step = 14; y < 540; step *= 1.32, y += step) tr.push(rect(-40, y, 1680, 1 + step * 0.05));
  p.fill('mid', lon, 0.55).fill('mid', tr, 0.55);

  // hard pools under the tubes and their streaked reflections
  const pools: string[] = [], refl: string[] = [], reflDead: string[] = [];
  [[230, 0], [620, 1], [980, 0], [1380, 1]].forEach(([x, dead]) => {
    pools.push(poly([F(x - 90, WALL + 24), F(x + 90, WALL + 24), F(x + 130, 470), F(x - 130, 470)]));
    for (let y = WALL + 8; y < 500; y += 9 + (y - WALL) * 0.06) {
      if (r() < 0.35) continue;
      const q = F(x, y), w = 14 + (y - WALL) * 0.18 * (0.6 + r() * 0.8);
      (dead ? reflDead : refl).push(ink([[q[0] - w / 2, y], [q[0] + w / 2, y + (r() - 0.5) * 1.5]], 0.6, 2 + (y - WALL) * 0.012, 0.6, 2));
    }
  });
  p.fill('mid', pools, 0.55);
  p.fill('corridor', refl, 0.32).fill('corridor', reflDead, 0.32, DEAD_HALO);

  // the stone table and four stools: cast shadow, pedestal, top with a lit front lip
  const T = { x: 1090, y: 372 };
  p.fill('ink', ellipse(T.x + 30, T.y + 80, 230, 46, 22), 0.55);
  const stool = (x: number, y: number, s: number) => {
    p.fill('ink', poly([[x - 12 * s, y], [x + 12 * s, y], [x + 16 * s, y + 52 * s], [x - 16 * s, y + 52 * s]]));
    p.fill('mid', poly([[x - 12 * s, y], [x - 4 * s, y], [x - 6 * s, y + 52 * s], [x - 16 * s, y + 52 * s]]), 0.9);
    p.fill('body', ellipse(x, y, 40 * s, 13 * s, 16));
    p.fill('lit', poly([[x - 40 * s, y], [x + 40 * s, y], [x + 34 * s, y + 7 * s], [x - 34 * s, y + 7 * s]]), 0.8);
    p.fill('ink', ink([[x - 40 * s, y], [x, y + 13 * s], [x + 40 * s, y]], 1.5, 3 * s, 1.5, 6));
  };
  stool(T.x - 150, T.y - 34, 0.82);
  stool(T.x + 170, T.y - 30, 0.82);
  // pedestal
  p.fill('deep', poly([[T.x - 34, T.y], [T.x + 34, T.y], [T.x + 46, T.y + 96], [T.x - 46, T.y + 96]]));
  p.fill('mid', poly([[T.x - 34, T.y], [T.x - 14, T.y], [T.x - 20, T.y + 96], [T.x - 46, T.y + 96]]));
  p.fill('rim', poly([[T.x - 34, T.y], [T.x - 30, T.y], [T.x - 40, T.y + 96], [T.x - 46, T.y + 96]]), 0.6);
  // top
  p.fill('ink', ellipse(T.x, T.y + 10, 166, 40, 26));
  p.fill('body', ellipse(T.x, T.y, 162, 36, 26));
  p.fill('mid', ellipse(T.x + 26, T.y - 4, 120, 22, 22), 0.6);
  p.fill('lit', ink([[T.x - 162, T.y + 2], [T.x, T.y + 38], [T.x + 162, T.y + 2]], 1, 5, 1, 8), 0.9);
  p.fill('rim', ink([[T.x - 150, T.y - 6], [T.x - 90, T.y - 26]], 1, 2.5, 1, 2), 0.7);
  stool(T.x - 196, T.y + 70, 1.06);
  stool(T.x + 214, T.y + 76, 1.06);
  // a drain channel and grating running across the floor near the camera
  p.fill('ink', poly([[-40, 492], [1640, 476], [1640, 490], [-40, 506]]));
  const grate: string[] = [];
  for (let x = -30; x < 1640; x += 22) grate.push(rect(x, lerp(494, 478, x / 1640), 3, 10));
  p.fill('mid', grate, 0.7);
  p.fill('ink', ink([[-40, WALL], [800, WALL], [1640, WALL]], 4, 6, 4, 2));
  return p.toString();
}

/* ------------------------------------------------------------------ letterbox wall (600 x 380, beside the terminal) */
/** The letterbox bank in shadow, lit from below by the terminal; a notice board with blank sheets; an alarm bell.
 *  Transparent around the fixtures so pillars behind it still read. */
export function letterboxPlate(): string {
  const p = new Painter();
  const r = rng(5);
  const x0 = 24, y0 = 56, nc = 10, nr = 9, cw = 38, ch = 30;
  const W = nc * cw, H = nr * ch;
  // cabinet: ink carcass, a hard rim on the lower edge (light comes from below)
  p.fill('ink', rect(x0 - 12, y0 - 14, W + 24, H + 28));
  p.fill('mid', rect(x0 - 12, y0 - 14, W + 24, 6), 0.7);
  const shade: string[] = [], body: string[] = [], lit: string[] = [], slot: string[] = [], lock: string[] = [], edge: string[] = [];
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
    const x = x0 + i * cw, y = y0 + j * ch;
    const d = rect(x + 2, y + 2, cw - 4, ch - 4);
    // three bands of light, hard-edged: shadow at the top, lit rows at the bottom
    (j < 3 ? shade : j < 6 ? body : lit).push(d);
    slot.push(rect(x + 7, y + 8, cw - 20, 3));
    if (r() > 0.25) lock.push(rect(x + cw - 10, y + ch - 12, 3, 5));
    if (j >= 6) edge.push(rect(x + 2, y + ch - 5, cw - 4, 2));
  }
  p.fill('deep', shade).fill('body', body).fill('mid', lit);
  p.fill('ink', slot).fill('ink', lock, 0.8).fill('rim', edge, 0.55);
  // a few doors stuffed with flyers (flat paper wedges, no text)
  const flyer: string[] = [];
  [[2, 6], [7, 4], [4, 8], [9, 7]].forEach(([i, j]) => { const x = x0 + i * cw, y = y0 + j * ch; flyer.push(poly([[x + 8, y + 9], [x + cw - 12, y + 7], [x + cw - 10, y + 13], [x + 10, y + 15]])); });
  p.fill('cloth2', flyer, 0.75);
  // hard cast shadow from the ceiling beam across the top of the bank
  p.fill('ink', poly([[x0 - 12, y0 - 14], [x0 + W + 12, y0 - 14], [x0 + W + 12, y0 + 40], [x0 - 12, y0 + 92]]), 0.45);
  // heavy ink base, thinner top
  p.fill('ink', [ink([[x0 - 14, y0 + H + 14], [x0 + W + 14, y0 + H + 14]], 5, 7, 5, 2), ink([[x0 - 14, y0 - 14], [x0 + W + 14, y0 - 14]], 1.5, 2.5, 1.5, 2)]);

  // notice board: frame, glass, blank sheets pinned on it
  const nx = x0 + W + 40, ny = 88, nw = 124, nh = 170;
  p.fill('ink', rect(nx - 6, ny - 6, nw + 12, nh + 12));
  p.fill('body', rect(nx, ny, nw, nh));
  p.fill('cloth2', [rect(nx + 10, ny + 14, 46, 60), rect(nx + 64, ny + 22, 48, 40), rect(nx + 16, ny + 90, 40, 54)], 0.55);
  p.fill('glass', rect(nx + 70, ny + 76, 40, 70), 0.3);
  p.fill('figure', poly([[nx + 2, ny + 2], [nx + 40, ny + 2], [nx + 2, ny + 56]]), 0.12);
  p.fill('rim', rect(nx, ny + nh - 3, nw, 3), 0.6);
  // fire alarm bell above it: the one red point on the wall
  const bxc = nx + nw / 2, byc = 34;
  p.fill('ink', ellipse(bxc, byc, 20, 20, 18));
  p.fill('accent', ellipse(bxc, byc, 15, 15, 18));
  p.fill('ink', ellipse(bxc, byc, 4, 4, 8));
  p.fill('figure', poly([[bxc - 12, byc - 6], [bxc - 4, byc - 13], [bxc - 9, byc - 2]]), 0.4);
  // conduit from the bell to the ceiling
  p.fill('ink', rect(bxc - 2, -30, 4, 44));
  return p.toString();
}

