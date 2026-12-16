/* Painted background pieces: one Singapore night, many shots.
   Every piece draws into a Painter with flat cel tones (2-3 hard-edged tones per mass), variable-width ink,
   and rim light from the street. Coordinates are in the caller's viewBox (the hero uses 1600 x 1000).
   All pieces are deterministic (seeded) and cheap: generate once per mount, never per frame. */

import { Painter, Tone } from './painter';
import { Pt, rng, f, lerp, mix, poly, quad, rect, ellipse, ink, line } from './ink';

/* ------------------------------------------------------------------ sky */
export type SkyOpts = { w: number; h: number; seed?: number; bands?: number[]; gradientId: string };
/** Overcast night sky lit from below by the city: gradient plus hard-edged cloud bands with lit undersides. */
export function sky(p: Painter, o: SkyOpts) {
  const { w, h } = o;
  const r = rng(o.seed ?? 4);
  p.raw(`<defs><linearGradient id="${o.gradientId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-sky0"/><stop offset="0.55" class="st-sky1"/><stop offset="1" class="st-sky2"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${o.gradientId})"/>`);
  const bands = o.bands ?? [h * 0.16, h * 0.3, h * 0.42];
  const tones: [Tone, Tone][] = [['cloud1', 'cloudlit1'], ['cloud2', 'cloudlit2'], ['cloud3', 'cloudlit3']];
  bands.forEach((y, bi) => {
    const [base, lit] = tones[Math.min(bi, 2)];
    // cloud mass: scalloped top, flat-ish bottom
    const top: Pt[] = [];
    for (let x = -60; x <= w + 80; x += 50 + r() * 60) top.push([x, y - 70 - r() * 60]);
    const bottom: Pt[] = [];
    for (let x = w + 80; x >= -60; x -= 70 + r() * 80) bottom.push([x, y + r() * 16]);
    p.fill(base, poly([...top, [w + 80, y], ...bottom, [-60, y]]), 0.92 - bi * 0.08);
    // lit underside: a hard band hugging the bottom edge
    const lb: Pt[] = [];
    for (let x = -60; x <= w + 80; x += 60 + r() * 70) lb.push([x, y - 6 - r() * 12]);
    p.fill(lit, poly([...lb, [w + 80, y + 18], [-60, y + 20]]), 0.85);
  });
}

/* ------------------------------------------------------------------ far blocks (skyline) */
export type FarOpts = { x0: number; x1: number; ground: number; minH: number; maxH: number; seed?: number; lit?: number };
/** Distant HDB slabs as flat silhouettes with a lit edge and a scatter of windows. Two tones only. */
export function farBlocks(p: Painter, o: FarOpts) {
  const r = rng(o.seed ?? 21);
  const shapes: string[] = [], edges: string[] = [], wins: string[] = [];
  for (let x = o.x0; x < o.x1;) {
    const bw = 60 + r() * 110, bh = lerp(o.minH, o.maxH, r());
    const top = o.ground - bh;
    shapes.push(rect(x, top, bw, bh + 4));
    // roof furniture: water tank / lift motor room
    if (r() < 0.6) shapes.push(rect(x + bw * (0.2 + r() * 0.4), top - 14 - r() * 10, 18 + r() * 20, 30));
    edges.push(rect(x, top, 3, bh));
    const rows = Math.floor(bh / 16);
    for (let k = 1; k < rows; k++) {
      if (r() > (o.lit ?? 0.18)) continue;
      wins.push(rect(x + 6 + r() * (bw - 18), top + k * 16, 8, 3));
    }
    x += bw + 6 + r() * 30;
  }
  p.fill('far', shapes).fill('farlit', edges).fill('warm', wins, 0.7);
}

/* ------------------------------------------------------------------ HDB block */
export type BlockOpts = {
  /** front face corners: bottom-left, bottom-right, top-left, top-right (perspective from below) */
  BL: Pt; BR: Pt; TL: Pt; TR: Pt;
  /** side face outer edge (bottom, top); the side face spans from here to BL/TL */
  sideB: Pt; sideT: Pt;
  seed?: number;
  /** fractions along the front face (0..1) where downpipes run */
  pipes?: number[];
  /** draw laundry poles on the side face */
  laundry?: boolean;
  /** draw aircon condensers on the side face */
  aircon?: boolean;
  /** hard cast shadow polygon laid over the facade (two tones, clipped to the building) */
  shadow?: Pt[];
  /** corridor bays across the front face (default 8) */
  bays?: number;
  /** lift core span across the front face, as fractions (default [0.6, 0.71]) */
  core?: [number, number];
  /** floor indices (from the bottom) that hang laundry */
  laundryFloors?: number[];
};
/**
 * A public-housing slab seen from below: corridor parapets, fluorescent tubes (some dead),
 * doors and windows behind, downpipes with brackets, aircon condensers and laundry poles on the side face,
 * a two-tone cast shadow and a variable-width ink corner.
 */
export function hdbBlock(p: Painter, o: BlockOpts) {
  const r = rng(o.seed ?? 8);
  const { BL, BR, TL, TR, sideB, sideT } = o;
  const L = (t: number) => mix(BL, TL, t), R = (t: number) => mix(BR, TR, t), S = (t: number) => mix(sideB, sideT, t);
  const at = (t: number, u: number) => mix(L(t), R(t), u);
  const sideAt = (t: number, u: number) => mix(S(t), L(t), u);
  const BAYS = o.bays ?? 8;
  const core = o.core ?? [0.6, 0.71];
  const inCore = (u0: number, u1: number) => u1 > core[0] && u0 < core[1];

  // masses: side face in core shadow, front face recess tone (the parapets and columns are laid over it)
  p.fill('deep', quad(sideB, BL, TL, sideT));
  p.fill('ink', quad(BL, BR, TR, TL));

  // floor rows, spacing shrinking with height
  const rows: number[] = [];
  for (let t = 0.015, step = 0.074; t < 1; t += step, step *= 0.95) rows.push(t);

  const recess: string[] = [], parapet: string[] = [], lip: string[] = [], tubes: string[] = [], tubeDead: string[] = [];
  const warm: string[] = [], glass: string[] = [], doors: string[] = [], gates: string[] = [], shoeRack: string[] = [];
  const sideLedge: string[] = [], sideWin: string[] = [], sideWinLit: string[] = [];
  rows.forEach((t, i) => {
    const next = rows[i + 1] ?? Math.min(1.02, t + 0.035);
    const span = next - t;
    const tp = t + span * 0.42;       // parapet top
    const tc = next - span * 0.13;    // ceiling (slab above) bottom
    recess.push(quad(L(tp), R(tp), R(tc), L(tc)));
    parapet.push(quad(L(t), R(t), R(tp), L(tp)));
    lip.push(quad(L(tp - span * 0.07), R(tp - span * 0.07), R(tp), L(tp)));
    for (let k = 0; k < BAYS; k++) {
      const u0 = k / BAYS, u1 = (k + 1) / BAYS;
      if (inCore(u0, u1)) continue;
      const roll = r();
      // door + window pair per unit, set back behind the corridor
      const d0 = tp + span * 0.04, d1 = tc - span * 0.02;
      doors.push(quad(at(d0, u0 + 0.012), at(d0, u0 + 0.045), at(d1, u0 + 0.045), at(d1, u0 + 0.012)));
      if (roll < 0.3) gates.push(quad(at(d0, u0 + 0.018), at(d0, u0 + 0.022), at(d1, u0 + 0.022), at(d1, u0 + 0.018)));
      const w0 = d0 + (d1 - d0) * 0.1, w1 = d1 - (d1 - d0) * 0.3;
      const win = quad(at(w0, u0 + 0.06), at(w0, u1 - 0.02), at(w1, u1 - 0.02), at(w1, u0 + 0.06));
      if (roll > 0.64) warm.push(win); else if (roll > 0.55) glass.push(win);
      if (roll < 0.12) shoeRack.push(quad(at(tp, u0 + 0.05), at(tp, u0 + 0.08), at(tp + span * 0.1, u0 + 0.08), at(tp + span * 0.1, u0 + 0.05)));
      // fluorescent tube under the ceiling; ~1 in 6 dead (drawn dim)
      const y0 = tc - span * 0.02, y1 = tc + span * 0.03;
      (r() < 0.17 ? tubeDead : tubes).push(quad(at(y0, u0 + 0.03), at(y0, u0 + 0.075), at(y1, u0 + 0.075), at(y1, u0 + 0.03)));
    }
    // side face: service ledge per floor and narrow kitchen windows
    sideLedge.push(quad(sideAt(tp, 0), sideAt(tp, 1), sideAt(tp + span * 0.08, 1), sideAt(tp + span * 0.08, 0)));
    const wy0 = tp + span * 0.18, wy1 = tc - span * 0.05;
    (r() < 0.3 ? sideWinLit : sideWin).push(quad(sideAt(wy0, 0.6), sideAt(wy0, 0.82), sideAt(wy1, 0.82), sideAt(wy1, 0.6)));
  });
  p.fill('deep', recess).fill('deep', doors, 1).fill('ink', gates)
    .fill('warm', warm, 0.95).fill('glass', glass, 0.85).fill('mid', shoeRack, 0.9);
  p.fill('mid', parapet).fill('lit', lip).fill('corridor', tubes).fill('mid', tubeDead);
  p.fill('mid', sideLedge, 0.85).fill('ink', sideWin).fill('warm', sideWinLit, 0.8);

  // structural columns between every second bay: body tone, lit edge toward the street light
  const cols: string[] = [], colLit: string[] = [];
  for (let k = 0; k <= BAYS; k += 2) {
    const u = k / BAYS, w = 0.016;
    const u0 = Math.max(0, u - w / 2), u1 = Math.min(1, u + w / 2);
    cols.push(quad(at(0, u0), at(0, u1), at(1, u1), at(1, u0)));
    colLit.push(quad(at(0, u0), at(0, u0 + 0.004), at(1, u0 + 0.004), at(1, u0)));
  }
  // lift core: a solid shaft with a slit of lobby windows, interrupting the corridors
  const coreFace = quad(at(0, core[0]), at(0, core[1]), at(1, core[1]), at(1, core[0]));
  const slits: string[] = [];
  rows.forEach((t, i) => {
    const next = rows[i + 1] ?? t + 0.035, span = next - t;
    const a = t + span * 0.5, b = t + span * 0.82, c0 = core[0] + (core[1] - core[0]) * 0.36, c1 = core[0] + (core[1] - core[0]) * 0.56;
    slits.push(quad(at(a, c0), at(a, c1), at(b, c1), at(b, c0)));
  });
  p.fill('body', cols).fill('lit', colLit, 0.8);
  p.fill('body', coreFace).fill('mid', quad(at(0, core[0]), at(0, core[0] + 0.02), at(1, core[0] + 0.02), at(1, core[0])));
  p.fill('glass', slits, 0.7);

  // aircon condensers on the side face, sitting on the ledges
  if (o.aircon !== false) {
    const box: string[] = [], boxTop: string[] = [], fan: string[] = [], fanHub: string[] = [], boxInk: string[] = [];
    rows.forEach((t, i) => {
      if (i % 2 === 1 || r() < 0.2) return;
      const next = rows[i + 1] ?? t + 0.04, span = next - t, tp = t + span * 0.42;
      const a = sideAt(tp, 0.1), b = sideAt(tp, 0.48);
      const hgt = Math.abs(b[0] - a[0]) * 0.6;
      const c: Pt = [b[0], b[1] - hgt], d: Pt = [a[0], a[1] - hgt];
      box.push(quad(a, b, c, d));
      boxTop.push(quad(d, c, [c[0], c[1] + hgt * 0.14], [d[0], d[1] + hgt * 0.14]));
      const cx = (a[0] + b[0]) / 2 - (b[0] - a[0]) * 0.1, cy = (a[1] + c[1]) / 2 + hgt * 0.04, rr = hgt * 0.33;
      fan.push(ellipse(cx, cy, rr * 0.85, rr));
      fanHub.push(ellipse(cx, cy, rr * 0.25, rr * 0.28, 8));
      boxInk.push(ink([d, a, b], 1.5, 2.5, 1.5, 2));
    });
    p.fill('mid', box).fill('lit', boxTop).fill('ink', fan).fill('mid', fanHub).fill('ink', boxInk);
  }

  // laundry poles: a few floors only, poles out of the kitchen windows, garments in flat tones with a hard shade
  if (o.laundry !== false) {
    const poles: string[] = [], clothShade: string[] = [], clothInk: string[] = [];
    const cloth: Record<'cloth1' | 'cloth2' | 'cloth3', string[]> = { cloth1: [], cloth2: [], cloth3: [] };
    const floors = o.laundryFloors ?? [2, 4, 7];
    floors.forEach((i, fi) => {
      const t = rows[i]; if (t === undefined) return;
      const next = rows[i + 1] ?? t + 0.04, span = next - t;
      const base = sideAt(tc0(t, span), 0.72);
      const len = 120 + r() * 50;
      for (let k = 0; k < 2; k++) {
        const a: Pt = [base[0] + 6, base[1] - k * 12], b: Pt = [base[0] - len + k * 16, base[1] - 34 - k * 10];
        poles.push(ink([a, b], 3.5, 2.6, 1.4, 2));
        let g = 0.22 + fi * 0.05 + k * 0.08;
        while (g < 0.92) {
          const q = mix(a, b, g), gw = 22 + r() * 10, gh = 30 + r() * 18;
          const tone = (['cloth1', 'cloth2', 'cloth3'] as const)[(fi + k + Math.floor(g * 10)) % 3];
          const shirt = r() < 0.6;
          const shape = shirt
            ? poly([[q[0] - gw / 2, q[1]], [q[0] + gw / 2, q[1] - 2], [q[0] + gw / 2 + 6, q[1] + gh * 0.32], [q[0] + gw * 0.36, q[1] + gh * 0.34], [q[0] + gw * 0.38, q[1] + gh], [q[0] - gw * 0.38, q[1] + gh + 2], [q[0] - gw * 0.36, q[1] + gh * 0.34], [q[0] - gw / 2 - 6, q[1] + gh * 0.36]])
            : poly([[q[0] - gw / 2, q[1]], [q[0] + gw / 2, q[1] - 2], [q[0] + gw / 2 - 2, q[1] + gh * 1.25], [q[0] - gw / 2 + 2, q[1] + gh * 1.25 + 2]]);
          cloth[tone].push(shape);
          clothInk.push(ink([[q[0] - gw / 2, q[1]], [q[0] - gw / 2 + (shirt ? -6 : 2), q[1] + gh * (shirt ? 0.36 : 1.25)]], 1, 2, 1, 2), ink([[q[0] - gw * 0.38, q[1] + gh + 1], [q[0] + gw * 0.38, q[1] + gh]], 1, 2, 1, 2));
          clothShade.push(poly([[q[0] + 2, q[1] - 1], [q[0] + gw / 2, q[1] - 2], [q[0] + gw / 2 + (shirt ? 6 : -2), q[1] + gh * (shirt ? 0.32 : 1.25)], [q[0] + 2, q[1] + gh * (shirt ? 1 : 1.25)]]));
          g += 0.2 + r() * 0.08;
        }
      }
    });
    p.fill('ink', poles).fill('cloth1', cloth.cloth1).fill('cloth2', cloth.cloth2).fill('cloth3', cloth.cloth3).fill('deep', clothShade, 0.55).fill('ink', clothInk);
  }

  // downpipes with brackets at every floor
  const pipeBody: string[] = [], pipeLit: string[] = [], pipeInk: string[] = [], brackets: string[] = [];
  for (const u of o.pipes ?? [0.04, 0.47, 0.93]) {
    const w0 = 0.011;
    const a = at(0, u), b = at(0, u + w0), c = at(1, u + w0 * 0.7), d = at(1, u);
    pipeBody.push(quad(a, b, c, d));
    pipeLit.push(quad(a, mix(a, b, 0.32), mix(d, c, 0.32), d));
    pipeInk.push(ink([b, c], 2.5, 2, 1, 2), ink([a, d], 2, 1.6, 0.8, 2));
    rows.forEach((t) => { const q0 = at(t + 0.004, u - 0.005), q1 = at(t + 0.004, u + w0 + 0.005); brackets.push(quad(q0, q1, [q1[0], q1[1] - 6], [q0[0], q0[1] - 6])); });
  }
  p.fill('mid', pipeBody).fill('rim', pipeLit, 0.6).fill('ink', pipeInk).fill('ink', brackets);

  // two-tone hard cast shadow (penumbra band, then core), clipped to the building
  if (o.shadow) {
    const s = o.shadow, id = `hdb-clip-${o.seed ?? 8}`;
    p.raw(`<clipPath id="${id}"><path d="${poly([sideB, BR, TR, sideT])}"/></clipPath><g clip-path="url(#${id})">`);
    p.fill('deep', poly(s.map(([x, y], i) => [x, y + (i < s.length / 2 ? -28 : 28)] as Pt)), 0.4);
    p.fill('ink', poly(s), 0.55);
    p.raw('</g>');
  }

  // rim light down the near corner, then variable-width ink: heavy at the base (near), thin at the top
  p.fill('rim', ink([[BL[0] + 5, BL[1]], [TL[0] + 4, TL[1]]], 5, 3.5, 1, 2), 0.8);
  p.fill('ink', [
    ink([BL, mix(BL, TL, 0.5), TL], 10, 5, 1.6, 4),
    ink([sideB, sideT], 6, 3.5, 1.2, 2),
    ink([BR, TR], 7, 4, 1.5, 2),
  ]);
}
const tc0 = (t: number, span: number) => t + span * 0.86;

/* ------------------------------------------------------------------ viaduct */
export type ViaductOpts = {
  /** underside slab: top edge (far) and bottom edge (near fascia) */
  top0: Pt; top1: Pt; bot0: Pt; bot1: Pt;
  ribs?: number;
};
/** Elevated rail viaduct seen from below: coffered underside, ribs, fascia with a lit lip and a hot rim. */
export function viaduct(p: Painter, o: ViaductOpts) {
  const { top0, top1, bot0, bot1 } = o;
  const n = o.ribs ?? 15;
  p.fill('deep', quad(top0, top1, bot1, bot0));
  // coffers between ribs: half-tone panels with a hard shadow wedge
  const coffer: string[] = [], wedge: string[] = [], ribs: string[] = [], ribLit: string[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    const a = mix(top0, top1, u0 + 0.012), b = mix(top0, top1, u1 - 0.012), c = mix(bot0, bot1, u1 - 0.012), d = mix(bot0, bot1, u0 + 0.012);
    const a2 = mix(a, d, 0.18), b2 = mix(b, c, 0.18), c2 = mix(b, c, 0.84), d2 = mix(a, d, 0.84);
    coffer.push(quad(a2, b2, c2, d2));
    wedge.push(quad(a2, b2, mix(b2, c2, 0.35), mix(a2, d2, 0.55)));
  }
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = mix(top0, top1, u), b = mix(bot0, bot1, u);
    ribs.push(ink([a, b], 8, 9, 11, 2));
    ribLit.push(poly([[b[0] - 9, b[1] - 20], [b[0] + 1, b[1] - 22], [b[0] + 1, b[1]], [b[0] - 9, b[1]]]));
  }
  p.fill('body', coffer).fill('deep', wedge, 0.8).fill('ink', ribs).fill('mid', ribLit);
  // fascia band, its lit lip, the hot rim from the street lamps, then the heavy ink edge
  const fb0: Pt = [bot0[0], bot0[1] + 46], fb1: Pt = [bot1[0], bot1[1] + 42];
  p.fill('mid', quad(bot0, bot1, fb1, fb0));
  p.fill('lit', quad([bot0[0], bot0[1] + 30], [bot1[0], bot1[1] + 27], fb1, fb0));
  p.fill('rim', ink([[bot0[0], bot0[1] + 44], mix([bot0[0], bot0[1] + 44], [bot1[0], bot1[1] + 40], 0.5), [bot1[0], bot1[1] + 40]], 1.5, 4, 1.5, 3), 0.7);
  // noise-barrier panels along the top of the fascia
  const panels: string[] = [];
  for (let i = 0; i < 26; i++) { const u0 = i / 26 + 0.004, u1 = (i + 1) / 26 - 0.004; panels.push(quad(mix(bot0, bot1, u0), mix(bot0, bot1, u1), [lerp(bot0[0], bot1[0], u1), lerp(bot0[1], bot1[1], u1) + 18], [lerp(bot0[0], bot1[0], u0), lerp(bot0[1], bot1[1], u0) + 18])); }
  p.fill('body', panels, 0.9);
  p.fill('ink', [ink([bot0, bot1], 4, 7, 4, 2), ink([fb0, fb1], 3, 5, 3, 2)]);
}

/* ------------------------------------------------------------------ pier */
export type PierOpts = { topL: Pt; topR: Pt; baseL: Pt; baseR: Pt; head?: boolean };
/** Round concrete pier: rim-lit left edge, half tone, core shadow, variable ink (heavier near the ground). */
export function pier(p: Painter, o: PierOpts) {
  const { topL, topR, baseL, baseR } = o;
  p.fill('body', quad(topL, topR, baseR, baseL));
  // half tone band and core shadow (hard edges), toward the right
  p.fill('mid', quad(mix(topL, topR, 0.12), mix(topL, topR, 0.32), mix(baseL, baseR, 0.32), mix(baseL, baseR, 0.12)), 0.9);
  p.fill('deep', quad(mix(topL, topR, 0.62), topR, baseR, mix(baseL, baseR, 0.58)));
  p.fill('ink', quad(mix(topL, topR, 0.86), topR, baseR, mix(baseL, baseR, 0.84)), 0.6);
  // rim from the lamp
  p.fill('lit', quad(topL, mix(topL, topR, 0.1), mix(baseL, baseR, 0.1), baseL));
  p.fill('rim', quad(mix(topL, topR, 0.1), mix(topL, topR, 0.125), mix(baseL, baseR, 0.125), mix(baseL, baseR, 0.1)), 0.8);
  // formwork joints
  const joints: string[] = [];
  for (let t = 0.18; t < 0.95; t += 0.16) joints.push(ink([mix(topL, baseL, t), mix(topR, baseR, t)], 0.8, 1.8, 0.8, 2));
  p.fill('deep', joints, 0.8);
  p.fill('ink', [ink([topL, baseL], 3, 6, 10, 2), ink([topR, baseR], 3, 6, 11, 2)]);
  if (o.head !== false) {
    const w = topR[0] - topL[0];
    const h0: Pt = [topL[0] - w * 0.45, topL[1] + 6], h1: Pt = [topR[0] + w * 0.45, topR[1] - 6];
    const h2: Pt = [topR[0] + w * 0.12, topR[1] + 58], h3: Pt = [topL[0] - w * 0.12, topL[1] + 70];
    p.fill('mid', quad(h0, h1, h2, h3));
    p.fill('deep', quad(mix(h0, h1, 0.55), h1, h2, mix(h3, h2, 0.6)));
    p.fill('lit', quad(h3, mix(h3, h2, 0.5), mix(mix(h3, h2, 0.5), mix(h0, h1, 0.5), 0.15), mix(h3, h0, 0.15)), 0.9);
    p.fill('ink', ink([h0, h3, h2, h1], 3, 6, 3, 4));
  }
}

/* ------------------------------------------------------------------ pedestrian signal */
export type SignalOpts = { x: number; y: number; s?: number; mount?: 'left' | 'right' | 'none' };
/**
 * Pedestrian crossing signal: housing, hooded visors, lit red lens with a standing-figure pictogram,
 * dark lower lens with the walking figure unlit. The one hot accent of the night.
 * (x, y) is the housing's top-left; s scales a 60 x 120 unit housing.
 */
export function signal(p: Painter, o: SignalOpts) {
  const s = o.s ?? 1, X = (v: number) => o.x + v * s, Y = (v: number) => o.y + v * s;
  // mounting bracket to the pier/pole
  if (o.mount !== 'none') {
    const dir = o.mount === 'right' ? 1 : -1, bx = dir > 0 ? X(60) : X(0);
    p.fill('ink', [rect(Math.min(bx, bx + dir * 22 * s), Y(22), 22 * s, 8 * s), rect(Math.min(bx, bx + dir * 22 * s), Y(88), 22 * s, 8 * s)]);
  }
  // housing with a hard rim on the lamp side
  p.fill('ink', rect(X(0), Y(0), 60 * s, 120 * s));
  p.fill('mid', rect(X(2), Y(2), 4 * s, 116 * s), 0.9);
  // lenses
  p.fill('accent', rect(X(7), Y(8), 46 * s, 48 * s));
  p.fill('signaloff', rect(X(7), Y(64), 46 * s, 48 * s));
  // visor hoods: hard ink wedges over each lens
  p.fill('ink', [poly([[X(3), Y(6)], [X(57), Y(6)], [X(63), Y(-4)], [X(-3), Y(-4)]]), poly([[X(3), Y(62)], [X(57), Y(62)], [X(63), Y(52)], [X(-3), Y(52)]])]);
  // standing figure (lit): round head, square shoulders, arms straight down, legs together, feet
  const fig = [
    ellipse(X(30), Y(17), 4.6 * s, 4.6 * s, 14),
    poly([[X(22), Y(24)], [X(38), Y(24)], [X(39.5), Y(27)], [X(39.5), Y(39)], [X(36.5), Y(39)], [X(36.5), Y(29)], [X(35), Y(29)], [X(35), Y(51)], [X(31), Y(51)], [X(31), Y(39)], [X(29), Y(39)], [X(29), Y(51)], [X(25), Y(51)], [X(25), Y(29)], [X(23.5), Y(29)], [X(23.5), Y(39)], [X(20.5), Y(39)], [X(20.5), Y(27)]]),
  ];
  p.fill('figure', fig);
  // walking figure (unlit): same family, mid-stride, barely visible on the dark lens
  const walk = [
    ellipse(X(31), Y(73), 4.2 * s, 4.2 * s, 12),
    poly([[X(27), Y(79)], [X(34), Y(79)], [X(39), Y(89)], [X(36.5), Y(90.5)], [X(33.5), Y(85)], [X(34), Y(94)], [X(40), Y(106)], [X(36.5), Y(107.5)], [X(31), Y(97)], [X(27), Y(107.5)], [X(23), Y(106)], [X(28), Y(93)], [X(28), Y(85)], [X(24.5), Y(91)], [X(21.5), Y(89.5)]]),
  ];
  p.fill('deep', walk, 0.9);
  // lens glare: a single hard sliver, no blur
  p.fill('figure', poly([[X(9), Y(10)], [X(18), Y(10)], [X(9), Y(22)]]), 0.35);
}

/* ------------------------------------------------------------------ street lamp */
export type LampOpts = { x: number; base: number; top: number; armTo: number; armY?: number };
/** Tapered steel pole (wider near camera), curved arm, lamp head with a lit tube. */
export function streetLamp(p: Painter, o: LampOpts) {
  const X = o.x, armY = o.armY ?? o.top - 50;
  p.fill('ink', [
    ink([[X, o.base], [X + 5, lerp(o.base, o.top, 0.55)], [X + 12, o.top]], 22, 15, 11, 3),
    ink([[X + 12, o.top + 4], [X - 40, armY], [o.armTo + 40, armY - 12]], 10, 8, 6, 6),
  ]);
  p.fill('rim', ink([[X + 3, o.base], [X + 8, lerp(o.base, o.top, 0.55)], [X + 14, o.top + 12]], 4, 3, 1.5, 3), 0.9);
  // head
  const hy = armY - 24;
  p.fill('ink', poly([[o.armTo - 40, hy], [o.armTo + 36, hy + 6], [o.armTo + 40, hy + 24], [o.armTo - 44, hy + 20]]));
  p.fill('lamp', poly([[o.armTo - 34, hy + 20], [o.armTo + 34, hy + 24], [o.armTo + 26, hy + 34], [o.armTo - 28, hy + 31]]));
  p.fill('rim', ink([[o.armTo - 40, hy + 1], [o.armTo + 36, hy + 7]], 1, 2.5, 1, 2), 0.6);
}

/* ------------------------------------------------------------------ cables */
/** Slack overhead cables; each cable is a list of points and a max ink width. */
export function cables(p: Painter, lines: { pts: Pt[]; w: number }[]) {
  p.fill('ink', lines.map((c) => ink(c.pts, c.w * 0.6, c.w, c.w * 0.6, 10)));
}

/* ------------------------------------------------------------------ railing */
export type RailingOpts = { x0: number; x1: number; y0: number; y1: number; bottom: number; post?: number };
/** Foreground railing (y0 at x0, y1 at x1 along its top rail): posts, wet highlight on the top rail. */
export function railing(p: Painter, o: RailingOpts) {
  const yAt = (x: number) => lerp(o.y0, o.y1, (x - o.x0) / (o.x1 - o.x0));
  const posts: string[] = [], postLit: string[] = [], bars: string[] = [];
  const step = o.post ?? 92;
  for (let x = o.x0 + 20; x < o.x1; x += step) {
    const y = yAt(x);
    posts.push(poly([[x, y], [x + 14, y - 0.5], [x + 14, o.bottom], [x, o.bottom]]));
    postLit.push(poly([[x + 1, y + 6], [x + 4, y + 6], [x + 4, o.bottom], [x + 1, o.bottom]]));
    // two thin balusters between posts
    for (const k of [0.36, 0.68]) { const bx = x + step * k; bars.push(line([bx, yAt(bx) + 12], [bx, o.bottom], 5, 0.8)); }
  }
  p.fill('ink', poly([[o.x0, yAt(o.x0) + 70], [o.x1, yAt(o.x1) + 70], [o.x1, o.bottom], [o.x0, o.bottom]]));
  p.fill('ink', [...posts, ...bars]).fill('lit', postLit, 0.7);
  p.fill('ink', ink([[o.x0, o.y0], mix([o.x0, o.y0], [o.x1, o.y1], 0.5), [o.x1, o.y1]], 14, 16, 12, 3));
  p.fill('rim', ink([[o.x0, o.y0 - 5], mix([o.x0, o.y0 - 5], [o.x1, o.y1 - 5], 0.5), [o.x1, o.y1 - 5]], 2, 3, 2, 3), 0.85);
  p.fill('lit', ink([[o.x0, o.y0 + 72], [o.x1, o.y1 + 72]], 2, 4, 2, 2), 0.8);
}

/* ------------------------------------------------------------------ wet ground and reflections */
export type GroundOpts = { x0: number; x1: number; y: number; bottom: number; seed?: number };
/** Wet asphalt: base tone, two puddle bands catching the sky, lane-mark fragments. */
export function wetGround(p: Painter, o: GroundOpts) {
  const r = rng(o.seed ?? 31);
  p.fill('wet', rect(o.x0, o.y, o.x1 - o.x0, o.bottom - o.y));
  const pools: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cx = lerp(o.x0, o.x1, r()), cy = lerp(o.y + 10, o.bottom - 10, r()), w = 140 + r() * 260, h = 8 + r() * 14;
    pools.push(poly([[cx - w / 2, cy], [cx - w * 0.3, cy - h], [cx + w * 0.35, cy - h * 0.8], [cx + w / 2, cy + 2], [cx + w * 0.2, cy + h * 0.7], [cx - w * 0.25, cy + h * 0.6]]));
  }
  p.fill('puddle', pools, 0.9);
}

export type Light = { x: number; tone: Tone; w: number };
/** Broken vertical ripples under each light source: the reflection that sells "it just rained". */
export function reflections(p: Painter, lights: Light[], top: number, bottom: number, seed = 17) {
  const r = rng(seed);
  for (const L of lights) {
    const strokes: string[] = [];
    for (let y = top + 4; y < bottom; y += 6 + (y - top) * 0.03) {
      if (r() < (y - top) / (bottom - top) * 0.6) continue;
      const k = 1 + (y - top) / 260, ww = L.w * (0.45 + r() * 0.9) * k, j = (r() - 0.5) * L.w * 0.5;
      strokes.push(ink([[L.x - ww / 2 + j, y], [L.x + ww / 2 + j, y + (r() - 0.5) * 1.5]], 0.6, 2.4 + r() * 2.4, 0.6, 2));
    }
    p.fill(L.tone, strokes, 0.8);
  }
}

/* ------------------------------------------------------------------ speed-line burst (opening, cuts) */
/** Thin wedges radiating from the origin, for impact frames. viewBox should be centred on 0,0. */
export function burst(count = 46, r0 = 230, r1 = 900, seed = 9): string {
  const r = rng(seed);
  const d: string[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + r() * 0.08, w = 0.006 + r() * 0.012, rr = r0 + r() * 120;
    const P = (rad: number, ang: number): Pt => [Math.cos(ang) * rad, Math.sin(ang) * rad];
    d.push(poly([P(rr, a), P(r1, a - w), P(r1, a + w)]));
  }
  return d.join('');
}

/* ------------------------------------------------------------------ light pools */
/** Soft light pool (the only gradients in the scene). Colour comes from --sc-glow-lamp / --sc-glow-signal,
 *  so the lamp's pool switches off in the morning while the signal's stays. */
export function glow(p: Painter, o: { id: string; kind: 'lamp' | 'signal'; cx: number; cy: number; r: number; ry?: number }) {
  p.raw(`<defs><radialGradient id="${o.id}"><stop offset="0" class="sg-${o.kind}"/><stop offset="0.45" class="sg-${o.kind}" stop-opacity="0.4"/><stop offset="1" class="sg-${o.kind}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${f(o.cx)}" cy="${f(o.cy)}" rx="${f(o.r)}" ry="${f(o.ry ?? o.r)}" fill="url(#${o.id})"/>`);
}
