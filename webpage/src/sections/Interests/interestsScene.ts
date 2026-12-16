/* The overpass shot: standing on a pedestrian overhead bridge at night, looking out over the rail and down
   the road. The bridge's own structure (roof fascia, deck rail, the stair falling away on the right) gives the
   frame its hard diagonals; far below, a junction with the one red signal, lamps, and warm block windows.
   Four plates in one 1600 x 1000 set, painted back to front. */

import { Painter } from '../../foundation/art/painter';
import { Pt, ink, line, lerp, mix, poly, quad, rect, rng } from '../../foundation/art/ink';
import { sky, farBlocks, hdbBlock, signal, streetLamp, cables, railing, reflections, glow } from '../../foundation/art/pieces';

/** street level far below (the cross street at the junction) */
const STREET = 500;
/** vanishing point of the road running away under the bridge (CSS scales the receding car into it) */
export const VP: Pt = [880, STREET - 16];
const SIG = { x: 1128, y: 384, s: 0.6 };

/* ---------------------------------------------------------------- plate 1: sky, skyline, a block with warm windows */
export function farPlate(): string {
  const p = new Painter();
  sky(p, { w: 1600, h: 1000, seed: 12, gradientId: 'int-sky', bands: [120, 230, 330] });
  farBlocks(p, { x0: -40, x1: 1660, ground: STREET + 4, minH: 110, maxH: 250, seed: 61, lit: 0.34 });
  // a near block across the junction: lit corridors, warm windows, laundry
  hdbBlock(p, {
    BL: [1250, STREET + 2], BR: [1720, STREET + 8], TL: [1272, 20], TR: [1706, -10],
    sideB: [1190, STREET + 2], sideT: [1212, 44],
    seed: 19, bays: 7, core: [0.18, 0.28], pipes: [0.05, 0.62], laundry: false,
    shadow: [[1160, 200], [1720, 70], [1720, 170], [1160, 310]],
  });
  // a lower block far left, mostly behind the copy: just a lit edge and windows for depth
  hdbBlock(p, {
    BL: [-120, STREET + 2], BR: [330, STREET], TL: [-110, 190], TR: [320, 176],
    sideB: [-160, STREET + 2], sideT: [-150, 200],
    seed: 27, bays: 5, core: [0.7, 0.8], pipes: [0.4], laundry: false,
  });
  // living windows: a handful in the skyline that switch on and off (one slow loop, see CSS)
  p.open('class="sec-interests__wins"');
  p.fill('warm', [rect(486, 372, 10, 7), rect(618, 404, 10, 7), rect(902, 356, 9, 6), rect(1044, 420, 10, 7), rect(1312, 214, 16, 10)], 0.95);
  p.close();
  // a blank shop lightbox in the block's void deck: its tube is going, so it flickers now and then
  const LB = { x: 1286, y: 446, w: 96, h: 26 };
  p.fill('ink', rect(LB.x - 5, LB.y - 5, LB.w + 10, LB.h + 10)).fill('signaloff', rect(LB.x, LB.y, LB.w, LB.h));
  p.open('class="sec-interests__sign"');
  p.fill('glass', rect(LB.x, LB.y, LB.w, LB.h)).fill('corridor', rect(LB.x, LB.y, LB.w, 5), 0.9);
  p.close();
  return p.toString();
}

/* ---------------------------------------------------------------- plate 2: the street far below */
export function streetPlate(): string {
  const p = new Painter();
  const r = rng(44);
  // ground: the cross street and the road running away under the bridge (seen from above, widening toward us)
  p.fill('body', rect(-60, STREET - 6, 1720, 1060 - STREET));
  p.fill('wet', poly([[-60, STREET + 4], [1660, STREET + 4], [1660, STREET + 44], [-60, STREET + 52]]));
  const roadL = (y: number): Pt => mix(VP, [-260, 1060], (y - VP[1]) / (1060 - VP[1]));
  const roadR = (y: number): Pt => mix(VP, [2100, 1060], (y - VP[1]) / (1060 - VP[1]));
  p.fill('wet', poly([roadL(STREET + 40), roadR(STREET + 40), roadR(1060), roadL(1060)]));
  // kerbs: lit edge toward the lamps, ink under it
  p.fill('lit', [ink([roadL(STREET + 44), roadL(1060)], 1, 3, 6, 2), ink([[-60, STREET + 2], [1660, STREET + 1]], 1.5, 2.5, 1.5, 2)], 0.75);
  // puddles on the road catching the sky
  const pools: string[] = [];
  for (let i = 0; i < 6; i++) {
    const t = 0.15 + r() * 0.8, y = lerp(STREET + 60, 1000, t), a = roadL(y)[0], b = roadR(y)[0];
    const cx = lerp(a, b, 0.2 + r() * 0.6), w = (60 + r() * 120) * (0.4 + t), h = 4 + t * 10;
    pools.push(poly([[cx - w / 2, y], [cx - w * 0.2, y - h], [cx + w * 0.4, y - h * 0.7], [cx + w / 2, y + 2], [cx, y + h * 0.6]]));
  }
  p.fill('puddle', pools, 0.85);
  // lane markings converging on the vanishing point; the zebra at the junction
  const dashes: string[] = [];
  for (const u of [0.34, 0.66]) {
    for (let t = 0.06; t < 1; t += 0.12) {
      const y0 = lerp(STREET + 50, 1060, t), y1 = lerp(STREET + 50, 1060, t + 0.05);
      const a = mix(roadL(y0), roadR(y0), u), b = mix(roadL(y1), roadR(y1), u), wd = 2 + t * 8;
      dashes.push(quad([a[0] - wd / 2, a[1]], [a[0] + wd / 2, a[1]], [b[0] + wd / 2, b[1]], [b[0] - wd / 2, b[1]]));
    }
  }
  const zebra: string[] = [];
  for (let k = 0; k < 9; k++) {
    const y = STREET + 48, u0 = 0.08 + k * 0.1, u1 = u0 + 0.05;
    const yA = y, yB = y + 26;
    zebra.push(quad(mix(roadL(yA), roadR(yA), u0), mix(roadL(yA), roadR(yA), u1), mix(roadL(yB), roadR(yB), u1), mix(roadL(yB), roadR(yB), u0)));
  }
  p.fill('lit', dashes, 0.55).fill('lit', zebra, 0.42);

  // traffic on the cross street: a few cars as headlight streaks (the section's one looping move, see CSS)
  const car = (x: number, y: number, dir: 1 | -1) => {
    const head = dir > 0 ? rect(x + 44, y, 14, 5) : rect(x - 58, y, 14, 5);
    p.fill('ink', poly([[x - 40, y - 10], [x + 40, y - 12], [x + 46, y + 8], [x - 44, y + 8]]));
    p.fill('mid', rect(x - 30, y - 9, 56, 4), 0.9);
    p.fill('lamp', head);
    p.fill('warm', dir > 0 ? rect(x - 150, y + 1, 186, 3) : rect(x - 36, y + 1, 186, 3), 0.45);
  };
  p.open('class="sec-interests__car sec-interests__car--1"');
  car(560, STREET + 22, 1);
  p.close();
  p.open('class="sec-interests__car sec-interests__car--2"');
  car(1380, STREET + 36, -1);
  p.close();
  // a car driving away under the bridge, down the road toward the vanishing point: two tail lights and
  // their trails on the wet road. CSS scales the group into the vanishing point (transform-origin = VP).
  p.open('class="sec-interests__away"');
  {
    const y = 800, cx = 930, w = 150;
    p.fill('ink', poly([[cx - w / 2, y - 64], [cx + w / 2, y - 66], [cx + w / 2 + 12, y + 10], [cx - w / 2 - 12, y + 12]]));
    p.fill('mid', poly([[cx - w / 2 + 20, y - 60], [cx + w / 2 - 20, y - 62], [cx + w / 2 - 10, y - 34], [cx - w / 2 + 10, y - 32]]), 0.9);
    p.fill('warm', [rect(cx - w / 2 - 4, y - 20, 34, 12), rect(cx + w / 2 - 30, y - 21, 34, 12)]);
    p.fill('warm', [
      poly([[cx - w / 2 - 2, y + 14], [cx - w / 2 + 28, y + 14], [cx - w / 2 + 46, y + 150], [cx - w / 2 - 34, y + 150]]),
      poly([[cx + w / 2 - 28, y + 13], [cx + w / 2 + 2, y + 13], [cx + w / 2 + 40, y + 150], [cx + w / 2 - 40, y + 150]]),
    ], 0.35);
  }
  p.close();

  // street lamps along the road (lit from below: their pools fall on the junction)
  glow(p, { id: 'int-lamp-glow', kind: 'lamp', cx: 830, cy: 380, r: 220, ry: 190 });
  streetLamp(p, { x: 740, base: STREET + 30, top: 220, armTo: 830, armY: 250 });
  // the signal far below at the junction corner: the shot's one hot accent
  glow(p, { id: 'int-sig-glow', kind: 'signal', cx: SIG.x + 15, cy: SIG.y + 14, r: 110, ry: 120 });
  p.fill('ink', [ink([[SIG.x + 40, SIG.y + 10], [SIG.x + 41, STREET + 34]], 9, 8, 10, 2), rect(SIG.x + 28, STREET + 30, 26, 8)]);
  p.fill('rim', line([SIG.x + 37, SIG.y + 70], [SIG.x + 38, STREET + 30], 2), 0.7);
  signal(p, { ...SIG, mount: 'right' });
  reflections(p, [
    { x: SIG.x + 15, tone: 'accent', w: 22 },
    { x: 830, tone: 'lamp', w: 30 },
    { x: 1330, tone: 'warm', w: 14 },
  ], STREET + 46, 760, 29);
  // overhead cables strung between the blocks, crossing behind the bridge; they sway in the wind (CSS)
  p.open('class="sec-interests__cables"');
  cables(p, [
    { pts: [[-60, 236], [520, 300], [1100, 284], [1680, 196]], w: 4 },
    { pts: [[-60, 262], [560, 336], [1120, 314], [1680, 226]], w: 2.6 },
  ]);
  p.close();
  return p.toString();
}

/* ---------------------------------------------------------------- plate 3: the bridge we stand on */
/** roof fascia underside: falls from left to right on the house cant, read from below as a hard band */
const ROOF0: Pt = [-80, 214], ROOF1: Pt = [1680, 30];
const roofY = (x: number) => lerp(ROOF0[1], ROOF1[1], (x - ROOF0[0]) / (ROOF1[0] - ROOF0[0]));
/** deck rail top */
const RAIL0: Pt = [-80, 852], RAIL1: Pt = [1680, 706];
const railY = (x: number) => lerp(RAIL0[1], RAIL1[1], (x - RAIL0[0]) / (RAIL1[0] - RAIL0[0]));

export function bridgePlate(): string {
  const p = new Painter();
  // roof: ink mass, a deep soffit band, rafters, a rim-lit fascia catching the street light from below
  p.fill('ink', poly([[-80, -40], [1680, -40], ROOF1, ROOF0]));
  const soffit = (x: number, d: number): Pt => [x, roofY(x) - d];
  p.fill('deep', poly([soffit(-80, 62), soffit(1680, 62), soffit(1680, 14), soffit(-80, 14)]));
  const rafters: string[] = [], tubes: string[] = [], dead: string[] = [];
  for (let x = -40, i = 0; x < 1680; x += 132, i++) {
    rafters.push(quad(soffit(x, 64), soffit(x + 16, 64), soffit(x + 22, 14), soffit(x + 6, 14)));
    if (i % 3 === 1) (i === 7 ? dead : tubes).push(quad(soffit(x + 40, 40), soffit(x + 104, 40), soffit(x + 104, 32), soffit(x + 40, 32)));
  }
  p.fill('ink', rafters).fill('corridor', tubes).fill('mid', dead);
  p.fill('mid', poly([soffit(-80, 12), soffit(1680, 12), soffit(1680, 0), soffit(-80, 0)]));
  p.fill('rim', ink([[-80, roofY(-80) + 1], [1680, roofY(1680) + 1]], 2, 4, 2.5, 2), 0.9);
  p.fill('ink', ink([[-80, roofY(-80) + 6], [1680, roofY(1680) + 6]], 6, 8, 5, 2));

  // roof columns: square steel posts down to the deck, lit edge toward the junction
  const colsInk: string[] = [], colsMid: string[] = [], colsLit: string[] = [];
  for (const x of [250, 1362]) {
    const t = roofY(x) + 6, b = railY(x) + 80, w = 30;
    colsInk.push(quad([x - 4, t], [x + w + 4, t], [x + w + 6, b], [x - 6, b]));
    colsMid.push(quad([x + w * 0.55, t], [x + w, t], [x + w + 1, b], [x + w * 0.55, b]));
    colsLit.push(quad([x, t], [x + 4, t], [x + 3, b], [x - 1, b]));
    // a bracket where the column meets the rail
    colsInk.push(rect(x - 14, railY(x) - 6, w + 28, 14));
  }
  p.fill('ink', colsInk).fill('mid', colsMid, 0.85).fill('rim', colsLit, 0.75);

  // the deck rail: posts, balusters, a heavy top rail with a rim, and the parapet below
  railing(p, { x0: RAIL0[0], x1: RAIL1[0], y0: RAIL0[1], y1: RAIL1[1], bottom: 1100, post: 128 });
  // a wire-mesh band in the rail (anti-throw screen): hatched in ink, see-through
  const mesh: string[] = [];
  for (let x = -60; x < 1680; x += 18) mesh.push(line([x, railY(x) + 8], [x + 26, railY(x + 26) + 66], 1.3, 0.9));
  p.fill('ink', mesh, 0.55);
  return p.toString();
}

/* ---------------------------------------------------------------- plate 4: the stair falling away (foreground) */
export function stairPlate(): string {
  const p = new Painter();
  // stair handrail and stringer dropping to the right: the counter-diagonal against the deck rail
  const H0: Pt = [1210, 690], H1: Pt = [1720, 1010];
  const S0: Pt = [1240, 790], S1: Pt = [1720, 1100];
  p.fill('ink', poly([S0, [1720, S0[1] - 20], [1720, 1120], S1]));
  // treads seen edge-on: lit nosing lines stepping down
  const nosing: string[] = [];
  for (let t = 0.04; t < 1; t += 0.085) {
    const a = mix(S0, S1, t);
    nosing.push(ink([[a[0] + 6, a[1] - 4], [a[0] + 120, a[1] - 26]], 1, 3, 1, 2));
  }
  p.fill('mid', nosing, 0.9);
  const bal: string[] = [];
  for (let t = 0.06; t < 1; t += 0.11) {
    const a = mix(H0, H1, t), b = mix(S0, S1, t);
    bal.push(line([a[0], a[1] + 6], [b[0] + 2, b[1]], 6, 0.85));
  }
  p.fill('ink', bal);
  p.fill('ink', ink([H0, mix(H0, H1, 0.5), H1], 12, 16, 22, 3));
  p.fill('rim', ink([[H0[0] + 2, H0[1] - 6], mix([H0[0], H0[1] - 6], [H1[0], H1[1] - 7], 0.5), [H1[0], H1[1] - 8]], 1.5, 3, 4, 3), 0.85);
  return p.toString();
}
