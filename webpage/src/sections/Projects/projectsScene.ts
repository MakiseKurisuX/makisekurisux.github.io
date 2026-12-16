/* The projects shot: the open top deck of a multi-storey car park, minutes after the rain stopped.
   Puddles hold the skyline and the lamps; aircraft-warning beacons on the far towers are the hot accent.
   Three plates in one 1200 x 1200 set (a squarer set than the street, because this section is tall). */

import { Painter } from '../../foundation/art/painter';
import { Pt, rng, lerp, poly, quad, rect, ink } from '../../foundation/art/ink';
import { sky, farBlocks, streetLamp, glow, reflections } from '../../foundation/art/pieces';

/* Living scenery: a few groups inside the plates carry a CSS loop class (Projects.css). Each loop is
   decorative, transform/opacity only, paused while the section is off screen, and still under reduced motion. */
const loop = (name: string) => `class="sec-projects-loop sec-projects-loop--${name}"`;

/** A hard-edged ring (outer ellipse minus inner, by winding), for ripples on the puddles. */
function ring(cx: number, cy: number, rx: number, ry: number, w: number, n = 22): string {
  const pts = (a: number, b: number): Pt[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [cx + Math.cos(t) * a, cy + Math.sin(t) * b] as Pt; });
  return poly(pts(rx, ry)) + poly(pts(rx - w, ry - w * 0.4).reverse());
}

export const VIEWBOX = '0 0 1200 1200';
const W = 1200;
const PARAPET = 640;   // top of the parapet wall
const DECK = 704;      // where the deck floor meets the wall
const VP: Pt = [610, 560];

/** far towers with beacons: [x, width, top] */
const TOWERS: [number, number, number][] = [[118, 74, 300], [858, 96, 236], [1046, 62, 352]];

export function skylinePlate(): string {
  const p = new Painter();
  sky(p, { w: W, h: 1200, seed: 12, gradientId: 'proj-sky', bands: [150, 290, 420] });
  // low cloud scraps drifting past after the rain: flat cel shapes, a lit top edge on each
  const scraps: [number, number, number][] = [[80, 196, 260], [520, 150, 320], [940, 214, 240], [1260, 170, 280]];
  p.open(loop('cloud'));
  p.fill('cloud2', scraps.map(([x, y, w]) => poly([[x, y], [x + w * 0.2, y - 16], [x + w * 0.55, y - 22], [x + w * 0.8, y - 10], [x + w, y + 4], [x + w * 0.7, y + 14], [x + w * 0.1, y + 12]])), 0.9);
  p.fill('cloudlit2', scraps.map(([x, y, w]) => poly([[x + w * 0.2, y - 16], [x + w * 0.55, y - 22], [x + w * 0.8, y - 10], [x + w * 0.55, y - 14]])), 0.9);
  p.close();
  // tall towers first, so the slab skyline overlaps their feet
  const body: string[] = [], edge: string[] = [], wins: string[] = [], caps: string[] = [];
  const r = rng(77);
  for (const [x, w, top] of TOWERS) {
    body.push(rect(x, top, w, 760 - top));
    caps.push(rect(x + w * 0.3, top - 34, 6, 36)); // mast
    edge.push(rect(x, top, 4, 760 - top));
    for (let y = top + 18; y < 640; y += 22) if (r() < 0.3) wins.push(rect(x + 10 + r() * (w - 26), y, 10, 4));
  }
  p.fill('far', [...body, ...caps]).fill('farlit', edge).fill('warm', wins, 0.6);
  farBlocks(p, { x0: -40, x1: W + 40, ground: 780, minH: 150, maxH: 330, seed: 41, lit: 0.2 });

  // a tower crane over a building site: lattice mast, jib and counter-jib, read as pure silhouette
  const mx = 548, jy = 262;
  const crane: string[] = [
    rect(mx - 9, jy, 18, 700 - jy),                                       // mast
    rect(mx - 250, jy - 6, 430, 12),                                      // jib
    rect(mx + 120, jy + 6, 58, 26),                                       // counterweight
    poly([[mx - 9, jy - 6], [mx, jy - 64], [mx + 9, jy - 6]]),            // apex
    ink([[mx, jy - 62], [mx - 240, jy - 6]], 1.4, 2, 1.4, 2),             // pendant lines
    ink([[mx, jy - 62], [mx + 170, jy - 6]], 1.4, 2, 1.4, 2),
    rect(mx - 150, jy + 6, 2, 150), rect(mx - 160, jy + 154, 22, 10),    // hook line and block
    rect(mx - 26, jy + 10, 34, 26),                                       // cab
  ];
  const lattice: string[] = [];
  for (let y = jy + 12; y < 690; y += 26) lattice.push(ink([[mx - 9, y], [mx + 9, y + 26]], 1.2, 1.6, 1.2, 2));
  for (let x = mx - 240; x < mx + 170; x += 24) lattice.push(ink([[x, jy - 6], [x + 12, jy + 6]], 1, 1.4, 1, 2));
  p.fill('deep', crane).fill('far', lattice, 0.9).fill('glass', rect(mx - 22, jy + 14, 12, 10), 0.8);

  // a nearer row of slabs just beyond the parapet: deeper tone, rim on the lit side, warm windows
  const near: string[] = [], nearRim: string[] = [], nearWin: string[] = [];
  const rn = rng(19);
  for (let x = -30; x < W + 30;) {
    const bw = 90 + rn() * 120, top = 470 + rn() * 130;
    near.push(rect(x, top, bw, 700 - top));
    nearRim.push(rect(x + bw - 4, top, 4, 700 - top));
    for (let y = top + 14; y < 640; y += 18) for (let k = 0; k < bw / 26 - 1; k++) if (rn() < 0.16) nearWin.push(rect(x + 10 + k * 26, y, 12, 5));
    x += bw + 18 + rn() * 70;
  }
  p.fill('deep', near).fill('lit', nearRim, 0.7).fill('warm', nearWin, 0.85);

  // the beacons: small, hard, the only red in the shot (towers and the crane's jib tip); they blink together, slowly
  p.open(loop('beacon')).fill('accent', [...TOWERS.map(([x, w, top]) => rect(x + w * 0.3 - 4, top - 44, 14, 10)), rect(mx - 4, jy - 74, 10, 10), rect(mx - 252, jy - 14, 10, 8)]).close();
  return p.toString();
}

export function deckPlate(): string {
  const p = new Painter();
  const r = rng(5);
  // deck floor, drawn first so the wall sits on it
  p.fill('wet', rect(-40, DECK - 6, W + 80, 1240 - DECK));
  // parapet: lit cap, body face, ink underside line, expansion joints
  p.fill('body', rect(-40, PARAPET, W + 80, DECK - PARAPET));
  p.fill('mid', rect(-40, PARAPET + 30, W + 80, DECK - PARAPET - 30));
  p.fill('lit', rect(-40, PARAPET - 10, W + 80, 12));
  p.fill('rim', rect(-40, PARAPET - 12, W + 80, 3), 0.8);
  const joints: string[] = [];
  for (let x = 30; x < W; x += 150) joints.push(rect(x, PARAPET + 2, 4, DECK - PARAPET - 2));
  p.fill('ink', [...joints, ink([[-40, PARAPET + 2], [W + 40, PARAPET + 2]], 3, 4, 3, 2), ink([[-40, DECK], [W + 40, DECK]], 4, 6, 4, 2)]);

  // puddles: sky caught in hard-edged pools, wider near the camera
  const pools: string[] = [];
  const spots: [number, number, number][] = [[170, 790, 260], [520, 760, 200], [900, 820, 330], [300, 980, 420], [820, 1090, 520], [120, 1150, 300]];
  for (const [cx, cy, w] of spots) {
    const h = 10 + w * 0.05;
    pools.push(poly([[cx - w / 2, cy], [cx - w * 0.28, cy - h], [cx + w * 0.3, cy - h * 0.8], [cx + w / 2, cy + 3], [cx + w * 0.18, cy + h * 0.8], [cx - w * 0.3, cy + h * 0.6]]));
  }
  p.fill('puddle', pools, 0.95);
  // drips off the lamps still land in two of the pools: rings spread and break, out of step
  p.open(loop('ripple')).fill('rim', [ring(300, 982, 120, 16, 5), ring(300, 982, 70, 10, 4)], 0.8).close();
  p.open(loop('ripple') + ' style="animation-delay:-1.6s"').fill('rim', [ring(936, 1090, 150, 20, 6), ring(936, 1090, 88, 12, 4)], 0.8).close();

  // parking bays: painted lines in perspective, rain-wet so they catch the lamps
  const lines: string[] = [];
  const at = (bx: number, y: number): Pt => { const t = (y - VP[1]) / (1200 - VP[1]); return [lerp(VP[0], bx, t), y]; };
  for (let bx = -1500; bx <= 2700; bx += 340) {
    const a = at(bx, 760), b = at(bx, 1010);
    const w0 = 2.5, w1 = 6;
    lines.push(poly([[a[0] - w0, a[1]], [a[0] + w0, a[1]], [b[0] + w1, b[1]], [b[0] - w1, b[1]]]));
  }
  lines.push(quad([-40, 756], [W + 40, 756], [W + 40, 762], [-40, 762]));
  lines.push(quad([-40, 1006], [W + 40, 1006], [W + 40, 1016], [-40, 1016]));
  p.fill('lit', lines, 0.55);
  // wheel stoppers at the head of each bay
  const stops: string[] = [], stopLit: string[] = [];
  for (let bx = -1330; bx <= 2700; bx += 340) {
    const c = at(bx, 790);
    if (c[0] < -20 || c[0] > W + 20) continue;
    stops.push(rect(c[0] - 38, 782, 76, 12));
    stopLit.push(rect(c[0] - 38, 782, 76, 3));
  }
  p.fill('ink', stops).fill('lit', stopLit, 0.8);

  // stair and lift core: a concrete box standing on the deck in front of the wall
  const cx0 = 650, cx1 = 820, ctop = 470, cbase = DECK + 40;
  p.fill('deep', quad([cx1, ctop + 8], [cx1 + 56, ctop + 24], [cx1 + 56, cbase - 8], [cx1, cbase]));
  p.fill('body', rect(cx0, ctop, cx1 - cx0, cbase - ctop));
  p.fill('ink', rect(cx0 - 12, ctop - 18, cx1 - cx0 + 80, 22)); // roof slab overhang
  p.fill('lit', rect(cx0 - 12, ctop - 22, cx1 - cx0 + 80, 5), 0.9);
  p.fill('deep', rect(cx0 + 44, ctop + 86, 70, cbase - ctop - 86)); // door recess
  p.fill('corridor', rect(cx0 + 52, ctop + 94, 54, cbase - ctop - 94)); // lit landing behind the glass door
  p.fill('ink', [rect(cx0 + 78, ctop + 94, 4, cbase - ctop - 94), rect(cx0 + 44, ctop + 70, 70, 10)]);
  p.fill('rim', rect(cx0, ctop, 4, cbase - ctop), 0.9);
  p.fill('ink', ink([[cx0 - 4, cbase], [cx1 + 60, cbase - 8]], 4, 6, 4, 2));

  // reflections straight down from each light, broken by the wet deck
  reflections(p, [
    { x: 300, tone: 'lamp', w: 44 },
    { x: 936, tone: 'lamp', w: 40 },
    { x: 729, tone: 'corridor', w: 30 },
    ...TOWERS.map(([x, w]) => ({ x: x + w * 0.3 + 3, tone: 'accent' as const, w: 14 })),
    { x: 470, tone: 'warm', w: 10 },
  ], DECK + 6, 1200, 23 + Math.floor(r() * 3));
  return p.toString();
}

export function lampPlate(): string {
  const p = new Painter();
  p.open(loop('glow'));
  glow(p, { id: 'proj-lamp-l', kind: 'lamp', cx: 300, cy: 330, r: 260, ry: 240 });
  glow(p, { id: 'proj-lamp-r', kind: 'lamp', cx: 936, cy: 300, r: 240, ry: 230 });
  p.close();
  streetLamp(p, { x: 176, base: 1130, top: 330, armTo: 300, armY: 340 });
  streetLamp(p, { x: 1074, base: 1010, top: 300, armTo: 936, armY: 312 });
  // concrete plinths the posts stand on
  p.fill('ink', [rect(150, 1112, 70, 30), rect(1050, 994, 62, 24)]);
  p.fill('lit', [rect(150, 1112, 70, 4), rect(1050, 994, 62, 4)], 0.8);
  // a fresh drip hanging off each lamp head: the rain has only just stopped
  p.fill('rim', [poly([[300, 352], [304, 364], [300, 370], [296, 364]]), poly([[936, 324], [940, 336], [936, 342], [932, 336]])], 0.8);
  // and the next drop, falling: it lets go of the head, drops, and is gone
  p.open(loop('drip')).fill('rim', [poly([[300, 366], [304, 378], [300, 386], [296, 378]]), poly([[936, 338], [940, 350], [936, 358], [932, 350]])], 0.9).close();
  return p.toString();
}

