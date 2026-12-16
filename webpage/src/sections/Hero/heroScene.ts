/* The hero shot: a rain-wet street under the elevated rail line, seen from a low canted angle.
   Five plates in one 1600 x 1000 set, painted back to front. Points of interest for the opening camera
   are exported so the animation and the drawing never drift apart. */

import { Painter } from '../../foundation/art/painter';
import { Pt, ink, poly, rect } from '../../foundation/art/ink';
import { sky, farBlocks, hdbBlock, viaduct, pier, signal, streetLamp, cables, railing, wetGround, reflections, glow, burst } from '../../foundation/art/pieces';

export const GROUND = 760;
/** camera targets (viewBox coordinates) for the opening inserts */
export const POI = {
  signal: [851, 586] as Pt,
  block: [1160, 470] as Pt,
  lamp: [826, 292] as Pt,
};

const SIG = { x: 822, y: 528, s: 0.98 };
const LAMP = { x: 690, base: GROUND + 8, top: 360, armTo: 828, armY: 318 };

export function skyPlate(): string {
  const p = new Painter();
  sky(p, { w: 1600, h: 1000, seed: 4, gradientId: 'hero-sky' });
  // distant blocks under the viaduct, left of the pier: depth behind the copy column
  farBlocks(p, { x0: -40, x1: 860, ground: GROUND + 4, minH: 150, maxH: 330, seed: 23, lit: 0.22 });
  return p.toString();
}

export function blockPlate(): string {
  const p = new Painter();
  hdbBlock(p, {
    BL: [1172, GROUND + 6], BR: [1840, GROUND + 6], TL: [1292, -90], TR: [1730, -90],
    sideB: [1016, GROUND + 6], sideT: [1214, -90],
    seed: 8,
    pipes: [0.035, 0.43, 0.9],
    shadow: [[1000, 330], [1840, 150], [1840, 300], [1000, 470]],
  });
  // a second, lower block far right: rhythm of lit corridors beyond the main slab
  return p.toString();
}

export function viaductPlate(): string {
  const p = new Painter();
  // wet road first (everything stands on it)
  wetGround(p, { x0: -100, x1: 1700, y: GROUND, bottom: 1060, seed: 31 });
  reflections(p, [
    { x: 851, tone: 'accent', w: 40 },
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
  glow(p, { id: 'hero-sig-glow', kind: 'signal', cx: POI.signal[0], cy: POI.signal[1] + 4, r: 150, ry: 170 });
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
  glow(p, { id: 'hero-lamp-glow', kind: 'lamp', cx: LAMP.armTo, cy: LAMP.armY + 20, r: 300, ry: 280 });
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
