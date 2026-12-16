/* The hero shot: a rain-wet street under the elevated rail line, seen from a low canted angle.
   Plates in one 1600 x 1000 set, painted back to front. Points of interest for the opening camera
   are exported so the animation and the drawing never drift apart.

   The street is alive: the things that move (a far train, laundry, a few flat windows, the crossing signal,
   the lamp's light pool, a morning glint) are drawn here as small separate "pieces" (heroLife.ts places them
   over the plates as their own little SVGs, so every loop is a compositor-only transform/opacity change,
   never a repaint of a whole plate). */

import { Painter } from '../../foundation/art/painter';
import { Pt, ink, poly, rect, quad, mix, lerp, rng, f, ellipse } from '../../foundation/art/ink';
import { sky, farBlocks, hdbBlock, viaduct, pier, signal, streetLamp, cables, railing, wetGround, reflections, glow, burst } from '../../foundation/art/pieces';

export const GROUND = 760;
/** camera targets (viewBox coordinates) for the opening inserts */
export const POI = {
  signal: [851, 586] as Pt,
  block: [1150, 470] as Pt,
  lamp: [826, 292] as Pt,
};

const SIG = { x: 822, y: 528, s: 0.98 };
const LAMP = { x: 690, base: GROUND + 8, top: 360, armTo: 828, armY: 318 };

/* ---------------------------------------------------------------- the far line (sky plate) */
/** the far elevated track: deck top edge, gently rising to the right (it converges with the main viaduct) */
const TRACK = { y0: 452, k: -0.035 };
const trackY = (x: number) => TRACK.y0 + TRACK.k * x;

export function skyPlate(): string {
  const p = new Painter();
  sky(p, { w: 1600, h: 1000, seed: 4, gradientId: 'hero-sky' });
  // distant blocks under the viaduct, left of the pier: depth behind the copy column
  farBlocks(p, { x0: -40, x1: 860, ground: GROUND + 4, minH: 150, maxH: 330, seed: 23, lit: 0.22 });
  // the far MRT line the train crosses on: thin deck, lit lip, slim piers down into the skyline
  const x0 = -80, x1 = 1120;
  const deck = quad([x0, trackY(x0)], [x1, trackY(x1)], [x1, trackY(x1) + 13], [x0, trackY(x0) + 14]);
  const piers: string[] = [];
  for (let x = 40; x < x1; x += 165) piers.push(poly([[x, trackY(x) + 12], [x + 11, trackY(x + 11) + 12], [x + 13, GROUND], [x - 2, GROUND]]));
  p.fill('far', [deck, ...piers]);
  p.fill('farlit', [ink([[x0, trackY(x0) + 1], [x1, trackY(x1) + 1]], 2, 2.5, 2, 2)], 0.9);
  p.fill('deep', ink([[x0, trackY(x0) + 13], [x1, trackY(x1) + 12]], 2, 3, 2, 2), 0.6);
  return p.toString();
}

/* ---------------------------------------------------------------- the block */
const BLK = {
  BL: [1172, GROUND + 6] as Pt, BR: [1840, GROUND + 6] as Pt, TL: [1292, -90] as Pt, TR: [1730, -90] as Pt,
  sideB: [1016, GROUND + 6] as Pt, sideT: [1214, -90] as Pt,
};
// the same floor rows hdbBlock() uses, so the moving pieces sit exactly on the drawing
const ROWS: number[] = [];
for (let t = 0.015, step = 0.074; t < 1; t += step, step *= 0.95) ROWS.push(t);
const L = (t: number) => mix(BLK.BL, BLK.TL, t), R = (t: number) => mix(BLK.BR, BLK.TR, t), S = (t: number) => mix(BLK.sideB, BLK.sideT, t);
const at = (t: number, u: number) => mix(L(t), R(t), u);
const sideAt = (t: number, u: number) => mix(S(t), L(t), u);
const LAUNDRY_FLOORS = [2, 4, 7];

export function blockPlate(): string {
  const p = new Painter();
  hdbBlock(p, {
    ...BLK,
    seed: 8,
    pipes: [0.035, 0.43, 0.9],
    shadow: [[1000, 330], [1840, 150], [1840, 300], [1000, 470]],
    laundry: false, // the garments are live pieces (they sway); the poles stay in the plate
  });
  p.fill('ink', poles().map(([a, b]) => ink([a, b], 3.5, 2.6, 1.4, 2)));
  return p.toString();
}

/** laundry poles out of the kitchen windows: two per floor */
function poles(): [Pt, Pt][] {
  const r = rng(61), out: [Pt, Pt][] = [];
  LAUNDRY_FLOORS.forEach((i) => {
    const t = ROWS[i], span = (ROWS[i + 1] ?? t + 0.04) - t;
    const base = sideAt(t + span * 0.86, 0.72), len = 120 + r() * 50;
    for (let k = 0; k < 2; k++) out.push([[base[0] + 6, base[1] - k * 12], [base[0] - len + k * 16, base[1] - 34 - k * 10]]);
  });
  return out;
}

/* ---------------------------------------------------------------- the street */
export function viaductBackPlate(): string {
  const p = new Painter();
  // wet road first (everything stands on it)
  wetGround(p, { x0: -100, x1: 1700, y: GROUND, bottom: 1060, seed: 31 });
  // (the signal's own reflection is a live piece: it changes colour with the signal)
  reflections(p, [
    { x: 826, tone: 'lamp', w: 50 },
    { x: 1250, tone: 'corridor', w: 22 },
    { x: 1330, tone: 'corridor', w: 16 },
    { x: 1420, tone: 'warm', w: 14 },
    { x: 380, tone: 'warm', w: 12 },
  ], GROUND + 6, 1000, 17);
  // kerb line: lit edge then ink
  p.fill('lit', ink([[-100, GROUND + 2], [1700, GROUND - 4]], 2, 4, 2, 2), 0.8);
  p.fill('ink', ink([[-100, GROUND - 4], [1700, GROUND - 10]], 3, 5, 3, 2));
  viaduct(p, { top0: [-140, 30], top1: [1740, -190], bot0: [-140, 290], bot1: [1740, 96], ribs: 16 });
  return p.toString();
}

export function viaductFrontPlate(): string {
  const p = new Painter();
  pier(p, { topL: [902, 196], topR: [1016, 184], baseL: [880, GROUND + 4], baseR: [1046, GROUND + 4] });
  // pipe and cable tray down the pier's shadow side
  p.fill('ink', ink([[1002, 250], [1012, 500], [1030, GROUND]], 5, 7, 9, 3));
  p.fill('mid', ink([[998, 250], [1007, 500], [1024, GROUND]], 1.5, 2.5, 3, 3), 0.8);
  signal(p, { ...SIG, mount: 'right' });
  // the pole collar that holds the signal
  p.fill('ink', [rect(SIG.x + 60 * SIG.s, SIG.y + 18, 24, 12), rect(SIG.x + 60 * SIG.s, SIG.y + 86, 24, 12)]);
  return p.toString();
}

export function lampPlate(): string {
  const p = new Painter();
  streetLamp(p, LAMP);
  // control box on the pole, rim-lit
  const bx = LAMP.x - 22, by = 560;
  p.fill('ink', rect(bx, by, 46, 70)).fill('mid', rect(bx + 4, by + 4, 10, 62), 0.9).fill('rim', rect(bx + 4, by + 4, 3, 62), 0.7);
  return p.toString();
}

export function forePlate(): string {
  const p = new Painter();
  cables(p, [
    { pts: [[-60, 470], [420, 560], [980, 540], [1680, 430]], w: 5 },
    { pts: [[-60, 505], [460, 612], [1000, 588], [1680, 478]], w: 3.6 },
    { pts: [[700, -20], [940, 150], [1300, 250], [1680, 300]], w: 3 },
  ]);
  // insulator blocks hanging on the lower cable
  p.fill('ink', [rect(452, 600, 10, 22), rect(1180, 552, 10, 20)]);
  railing(p, { x0: -80, x1: 760, y0: 900, y1: 852, bottom: 1100, post: 96 });
  // a drain grate in the kerb with a hard highlight
  p.fill('ink', poly([[1120, 930], [1260, 924], [1268, 948], [1114, 956]]));
  p.fill('lit', [rect(1132, 932, 124, 2), rect(1130, 942, 126, 2)], 0.6);
  return p.toString();
}

export const burstPlate = () => burst(46, 230, 900, 9);

/* ================================================================ live pieces
   Each piece: a box [x, y, w, h] in set units and a module-level build() returning SVG markup in set units. */
export type Box = [number, number, number, number];
export type Piece = { key: string; box: Box; build: () => string; cls: string; style?: Record<string, string | number> };

/* ---- the train: four cars on the far line, parked off the left edge; CSS runs it along the track ---- */
export const TRAIN = { x0: -720, len: 640, run: 2000 };
function trainBuild(): string {
  const p = new Painter();
  const cars = 4, gap = 7, cl = (TRAIN.len - gap * (cars - 1)) / cars, H = 30;
  const body: string[] = [], roof: string[] = [], under: string[] = [], win: string[] = [], mull: string[] = [], doors: string[] = [], rim: string[] = [];
  const P = (x: number, dy: number): Pt => [x, trackY(x) - dy];
  for (let c = 0; c < cars; c++) {
    const a = TRAIN.x0 + c * (cl + gap), b = a + cl;
    // lead car (right end) gets a raked nose
    const nose = c === cars - 1 ? 16 : 0;
    body.push(poly([P(a, 2), P(b - nose, 2), P(b, 9), P(b - 4, H), P(a, H)]));
    roof.push(poly([P(a + 2, H), P(b - 6, H), P(b - 9, H + 3), P(a + 4, H + 3)]));
    under.push(poly([P(a + 4, 2), P(b - 4, 2), P(b - 6, -1), P(a + 6, -1)]));
    rim.push(poly([P(a, H - 1), P(b - 5, H - 1), P(b - 5, H - 3.5), P(a, H - 3.5)]));
    // one long lit window band per car, broken by doors and mullions
    win.push(poly([P(a + 6, 12), P(b - 10 - nose, 12), P(b - 10 - nose, 24), P(a + 6, 24)]));
    for (let k = 1; k < 6; k++) { const x = lerp(a + 6, b - 10 - nose, k / 6); mull.push(poly([P(x - 1.2, 11), P(x + 1.2, 11), P(x + 1.2, 25), P(x - 1.2, 25)])); }
    for (const k of [0.3, 0.7]) { const x = lerp(a, b, k); doors.push(poly([P(x - 5, 4), P(x + 5, 4), P(x + 5, 26), P(x - 5, 26)])); }
  }
  p.fill('deep', under).fill('mid', body).fill('lit', roof, 0.9).fill('corridor', win).fill('body', doors).fill('ink', mull).fill('rim', rim, 0.5);
  // headlight on the nose
  const hx = TRAIN.x0 + TRAIN.len - 3;
  p.fill('lamp', poly([[hx - 4, trackY(hx) - 8], [hx + 2, trackY(hx) - 9], [hx + 2, trackY(hx) - 5], [hx - 4, trackY(hx) - 4]]));
  return p.toString();
}
const trainBox: Box = [TRAIN.x0 - 4, trackY(TRAIN.x0 + TRAIN.len) - 36, TRAIN.len + 12, trackY(TRAIN.x0) - trackY(TRAIN.x0 + TRAIN.len) + 42];

/* ---- laundry: garments on each pole; each pole's washing is one piece that sways from the pole ---- */
function garments(a: Pt, b: Pt, fi: number, k: number): string {
  const p = new Painter(), r = rng(300 + fi * 7 + k);
  const cloth: Record<'cloth1' | 'cloth2' | 'cloth3', string[]> = { cloth1: [], cloth2: [], cloth3: [] };
  const shade: string[] = [], line: string[] = [];
  let g = 0.22 + fi * 0.05 + k * 0.08;
  while (g < 0.92) {
    const q = mix(a, b, g), gw = 22 + r() * 10, gh = 30 + r() * 18;
    const tone = (['cloth1', 'cloth2', 'cloth3'] as const)[(fi + k + Math.floor(g * 10)) % 3];
    const shirt = r() < 0.6;
    cloth[tone].push(shirt
      ? poly([[q[0] - gw / 2, q[1]], [q[0] + gw / 2, q[1] - 2], [q[0] + gw / 2 + 6, q[1] + gh * 0.32], [q[0] + gw * 0.36, q[1] + gh * 0.34], [q[0] + gw * 0.38, q[1] + gh], [q[0] - gw * 0.38, q[1] + gh + 2], [q[0] - gw * 0.36, q[1] + gh * 0.34], [q[0] - gw / 2 - 6, q[1] + gh * 0.36]])
      : poly([[q[0] - gw / 2, q[1]], [q[0] + gw / 2, q[1] - 2], [q[0] + gw / 2 - 2, q[1] + gh * 1.25], [q[0] - gw / 2 + 2, q[1] + gh * 1.25 + 2]]));
    line.push(ink([[q[0] - gw / 2, q[1]], [q[0] - gw / 2 + (shirt ? -6 : 2), q[1] + gh * (shirt ? 0.36 : 1.25)]], 1, 2, 1, 2), ink([[q[0] - gw * 0.38, q[1] + gh + 1], [q[0] + gw * 0.38, q[1] + gh]], 1, 2, 1, 2));
    shade.push(poly([[q[0] + 2, q[1] - 1], [q[0] + gw / 2, q[1] - 2], [q[0] + gw / 2 + (shirt ? 6 : -2), q[1] + gh * (shirt ? 0.32 : 1.25)], [q[0] + 2, q[1] + gh * (shirt ? 1 : 1.25)]]));
    g += 0.2 + r() * 0.08;
  }
  p.fill('cloth1', cloth.cloth1).fill('cloth2', cloth.cloth2).fill('cloth3', cloth.cloth3).fill('deep', shade, 0.55).fill('ink', line);
  // the top floor hangs inside the block's cast shadow
  if (fi === 2) p.fill('ink', [...cloth.cloth1, ...cloth.cloth2, ...cloth.cloth3], 0.45);
  return p.toString();
}
const laundry: Piece[] = poles().map(([a, b], i) => {
  const fi = Math.floor(i / 2), k = i % 2;
  const x0 = Math.min(a[0], b[0]) - 20, x1 = Math.max(a[0], b[0]) + 14, y0 = Math.min(a[1], b[1]) - 4, y1 = Math.max(a[1], b[1]) + 66;
  const build = () => garments(a, b, fi, k);
  // sway pivots on the pole: origin at the pole's mid point, as a fraction of the box
  const m = mix(a, b, 0.5);
  return { key: `wash${i}`, box: [x0, y0, x1 - x0, y1 - y0] as Box, build, cls: `hero-wash hero-wash--${i}`, style: { '--ox': `${f(((m[0] - x0) / (x1 - x0)) * 100)}%`, '--oy': `${f(((m[1] - y0) / (y1 - y0)) * 100)}%` } };
});

/* ---- flats whose lights go on and off (night): a dark pane with a lit pane over it; CSS cuts the lit one ---- */
function windowQuad(row: number, bay: number): Pt[] {
  const t = ROWS[row], next = ROWS[row + 1], span = next - t;
  const tp = t + span * 0.42, tc = next - span * 0.13;
  const d0 = tp + span * 0.04, d1 = tc - span * 0.02;
  const w0 = d0 + (d1 - d0) * 0.1, w1 = d1 - (d1 - d0) * 0.3;
  const u0 = bay / 8, u1 = (bay + 1) / 8;
  return [at(w0, u0 + 0.06), at(w0, u1 - 0.02), at(w1, u1 - 0.02), at(w1, u0 + 0.06)];
}
const FLATS: [number, number][] = [[5, 0], [8, 1], [3, 1], [6, 2]];
const flats: Piece[] = FLATS.map(([row, bay], i) => {
  const q = windowQuad(row, bay);
  const xs = q.map((v) => v[0]), ys = q.map((v) => v[1]);
  const box: Box = [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) - Math.min(...xs) + 4, Math.max(...ys) - Math.min(...ys) + 4];
  const build = () => {
    const p = new Painter();
    // a figure-shaped shadow in the lit pane: somebody home
    const c = mix(mix(q[0], q[1], 0.3 + (i % 2) * 0.35), mix(q[3], q[2], 0.3 + (i % 2) * 0.35), 0.62);
    p.fill('warm', poly(q), 0.95).fill('deep', poly([[c[0] - 5, c[1] + 12], [c[0] - 4, c[1] - 2], [c[0] - 2, c[1] - 6], [c[0] + 2, c[1] - 6], [c[0] + 4, c[1] - 2], [c[0] + 5, c[1] + 12]]), 0.5);
    return p.toString();
  };
  return { key: `flat${i}`, box, build, cls: `hero-flat hero-flat--${i}` };
});
const flatDark: Piece = {
  key: 'flatdark', cls: 'hero-flats-dark',
  box: [1180, 150, 260, 520],
  build: () => { const p = new Painter(); p.fill('deep', FLATS.map(([r, b]) => poly(windowQuad(r, b)))); return p.toString(); },
};

/* ---- the crossing signal: red phase (glow + reflection) and walk phase (glow + reflection + lit walking figure) ---- */
const SX = (v: number) => SIG.x + v * SIG.s, SY = (v: number) => SIG.y + v * SIG.s;
function signalLight(kind: 'stop' | 'go'): string {
  const p = new Painter();
  const id = `hero-sig-${kind}`;
  const cx = POI.signal[0], cy = POI.signal[1] + 4;
  // light pool: the only soft gradient, same recipe as glow()
  const stop = kind === 'stop' ? 'class="sg-signal"' : 'class="hero-go-stop"';
  p.raw(`<defs><radialGradient id="${id}"><stop offset="0" ${stop}/><stop offset="0.45" ${stop} stop-opacity="0.4"/><stop offset="1" ${stop} stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy + (kind === 'go' ? 56 : 0)}" rx="150" ry="170" fill="url(#${id})"/>`);
  // broken ripples on the wet road under the lens
  const r = rng(kind === 'stop' ? 17 : 19), strokes: string[] = [], top = GROUND + 6, bottom = 1000, x = 851, w = 40;
  for (let y = top + 4; y < bottom; y += 6 + (y - top) * 0.03) {
    if (r() < (y - top) / (bottom - top) * 0.6) continue;
    const k = 1 + (y - top) / 260, ww = w * (0.45 + r() * 0.9) * k, j = (r() - 0.5) * w * 0.5;
    strokes.push(ink([[x - ww / 2 + j, y], [x + ww / 2 + j, y + (r() - 0.5) * 1.5]], 0.6, 2.4 + r() * 2.4, 0.6, 2));
  }
  if (kind === 'stop') p.fill('accent', strokes, 0.8);
  else p.raw(`<path class="hero-go" opacity="0.8" d="${strokes.join('')}"/>`);
  return p.toString();
}
function walkPhase(): string {
  const p = new Painter();
  // red lens off, its standing figure barely there
  p.fill('signaloff', rect(SX(7), SY(8), 46 * SIG.s, 48 * SIG.s));
  p.fill('deep', [
    poly([[SX(22), SY(24)], [SX(38), SY(24)], [SX(39.5), SY(39)], [SX(36.5), SY(39)], [SX(35), SY(51)], [SX(25), SY(51)], [SX(23.5), SY(39)], [SX(20.5), SY(39)]]),
    poly([[SX(26), SY(13)], [SX(34), SY(13)], [SX(34), SY(21)], [SX(26), SY(21)]]),
  ], 0.9);
  // walk lens lit, the walking figure in pictogram white
  p.raw(`<path class="hero-go" d="${rect(SX(7), SY(64), 46 * SIG.s, 48 * SIG.s)}"/>`);
  const s = SIG.s, X = SX, Y = SY;
  p.fill('figure', [
    ellipse(X(31), Y(73), 4.2 * s, 4.2 * s, 12),
    poly([[X(27), Y(79)], [X(34), Y(79)], [X(39), Y(89)], [X(36.5), Y(90.5)], [X(33.5), Y(85)], [X(34), Y(94)], [X(40), Y(106)], [X(36.5), Y(107.5)], [X(31), Y(97)], [X(27), Y(107.5)], [X(23), Y(106)], [X(28), Y(93)], [X(28), Y(85)], [X(24.5), Y(91)], [X(21.5), Y(89.5)]]),
  ]);
  p.fill('figure', poly([[X(9), Y(66)], [X(18), Y(66)], [X(9), Y(78)]]), 0.35);
  return p.toString();
}
const sigStop: Piece = { key: 'sigstop', box: [690, 410, 330, 600], build: () => signalLight('stop'), cls: 'hero-sig hero-sig--stop' };
const sigGo: Piece = { key: 'siggo', box: [690, 410, 330, 600], build: () => signalLight('go'), cls: 'hero-sig hero-sig--go' };
const sigWalk: Piece = { key: 'sigwalk', box: [SX(0), SY(0), 60 * SIG.s, 120 * SIG.s], build: walkPhase, cls: 'hero-sig hero-sig--walk' };

/* ---- the lamp's light pool (breathes at night) ---- */
const lampGlow: Piece = {
  key: 'lampglow', box: [LAMP.armTo - 300, LAMP.armY + 20 - 280, 600, 560], cls: 'hero-lampglow',
  build: () => { const p = new Painter(); glow(p, { id: 'hero-lamp-glow', kind: 'lamp', cx: LAMP.armTo, cy: LAMP.armY + 20, r: 300, ry: 280 }); return p.toString(); },
};

/* ---- morning: a glint of low sun running along the viaduct's wet fascia ---- */
const fascia = (x: number) => lerp(290, 96, (x + 140) / 1880) + 36;
const glint: Piece = {
  key: 'glint', box: [-60, fascia(-60) - 14, 300, 56], cls: 'hero-glint',
  build: () => {
    const p = new Painter(), a = -50, b = 230;
    p.fill('rim', ink([[a, fascia(a)], [b, fascia(b)]], 0.5, 9, 0.5, 2));
    p.fill('figure', ink([[a + 60, fascia(a + 60) - 1], [b - 50, fascia(b - 50) - 1]], 0.5, 4, 0.5, 2));
    p.fill('figure', poly([[a + 130, fascia(a + 130) - 12], [a + 134, fascia(a + 134) - 1], [a + 146, fascia(a + 146)], [a + 134, fascia(a + 134) + 1], [a + 130, fascia(a + 130) + 12], [a + 126, fascia(a + 126) + 1], [a + 114, fascia(a + 114)], [a + 126, fascia(a + 126) - 1]]));
    return p.toString();
  },
};

/** pieces per plane, in paint order; each list sits right above the plate named in its key */
export const LIFE = {
  sky: [{ key: 'train', box: trainBox, build: trainBuild, cls: 'hero-train' }] as Piece[],
  block: [flatDark, ...flats, ...laundry],
  street: [sigStop, sigGo, glint],
  signal: [sigWalk],
  lampBack: [lampGlow],
};
