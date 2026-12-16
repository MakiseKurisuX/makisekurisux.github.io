/* The Experience shot: an elevated MRT platform at night, seen from the platform across the tracks.
   Two plates in one 1600 x 1000 set, both rolled by the same cant so their horizons agree:
   - skyPlate: night sky, a far viaduct with a lit train, the skyline beyond the parapet (sticky, never moves)
   - stationPlate: canopy underside with tubes, the track bed, rails catching the signal, a train on the near
     track (its own group, run along the track with the scroll by CSS), platform screen doors, the platform floor
     and two canopy columns (sticky, pans sideways as the section scrolls).
   The signal's red lens is the shot's one hot accent. */

import { Painter } from '../../foundation/art/painter';
import { Pt, ink, poly, quad, rect, mix, lerp, rng, ellipse } from '../../foundation/art/ink';
import { sky, farBlocks, viaduct, pier, glow, reflections } from '../../foundation/art/pieces';

const ROLL = 'transform="rotate(-4 800 500)"';
/** key heights in the set */
const PARAPET = 588;     // top of the far trackside wall
const RAIL_FAR = 676;    // far rail pair
const RAIL_NEAR = 742;   // near rail pair
const EDGE = 846;        // platform edge (top of the coping)
const DOOR_TOP = 712;    // top rail of the half-height screen doors
const SIG = { x: 1236, y: 430 };

export function skyPlate(): string {
  const p = new Painter();
  sky(p, { w: 1600, h: 1000, seed: 12, gradientId: 'work-sky', bands: [150, 300, 420] });
  p.open(ROLL);
  // the other line: a far viaduct crossing the city with a lit train on it
  const vy0 = 452, vy1 = 430;
  p.fill('far', quad([-200, vy0], [1800, vy1], [1800, vy1 + 26], [-200, vy0 + 28]));
  p.fill('farlit', quad([-200, vy0 + 24], [1800, vy1 + 22], [1800, vy1 + 27], [-200, vy0 + 29]));
  const piers: string[] = [];
  for (let x = -120; x < 1800; x += 230) { const y = lerp(vy0, vy1, (x + 200) / 2000) + 26; piers.push(rect(x, y, 22, 140)); }
  p.fill('far', piers);
  // the train: a long body with a strip of lit windows
  const tx0 = 180, tx1 = 860, ty = (x: number) => lerp(vy0, vy1, (x + 200) / 2000);
  p.fill('farlit', quad([tx0, ty(tx0) - 26], [tx1, ty(tx1) - 26], [tx1 + 10, ty(tx1) - 2], [tx0, ty(tx0) - 1]));
  const wins: string[] = [];
  for (let x = tx0 + 10; x < tx1 - 16; x += 22) wins.push(rect(x, ty(x) - 20, 14, 7));
  p.fill('corridor', wins, 0.75);
  farBlocks(p, { x0: -200, x1: 1800, ground: PARAPET + 10, minH: 90, maxH: 250, seed: 41, lit: 0.24 });
  p.close();
  return p.toString();
}

export function stationPlate(): string {
  const p = new Painter();
  const r = rng(77);
  p.open(ROLL);

  /* ---- far trackside wall (parapet) and the track bed ---- */
  p.fill('body', quad([-240, PARAPET], [1840, PARAPET], [1840, EDGE + 20], [-240, EDGE + 20]));
  p.fill('lit', rect(-240, PARAPET, 2080, 6));
  p.fill('mid', rect(-240, PARAPET + 6, 2080, 22));
  // wall panels and their shadow joints
  const joints: string[] = [];
  for (let x = -200; x < 1840; x += 120) joints.push(rect(x, PARAPET + 6, 4, 50));
  p.fill('deep', joints).fill('deep', rect(-240, PARAPET + 56, 2080, 18));
  // the trough: ballast-less track bed, plinths under each rail pair
  p.fill('deep', rect(-240, PARAPET + 74, 2080, EDGE - PARAPET - 54));
  const plinth: string[] = [], sleepers: string[] = [];
  for (const y of [RAIL_FAR, RAIL_NEAR]) {
    plinth.push(rect(-240, y - 4, 2080, 18));
    for (let x = -230 + r() * 20; x < 1840; x += 46) sleepers.push(poly([[x, y + 14], [x + 30, y + 14], [x + 34, y + 22], [x - 4, y + 22]]));
  }
  p.fill('mid', plinth, 0.7).fill('body', sleepers);
  // rails: ink bodies, a lit crown, then the signal's red caught on the crowns near it
  const rails: string[] = [], crowns: string[] = [];
  for (const y of [RAIL_FAR, RAIL_NEAR]) for (const dy of [-10, 6]) {
    rails.push(rect(-240, y + dy, 2080, 7));
    crowns.push(rect(-240, y + dy, 2080, 2));
  }
  p.fill('ink', rails).fill('lit', crowns, 0.9);
  p.fill('accent', [RAIL_FAR - 10, RAIL_FAR + 6, RAIL_NEAR - 10, RAIL_NEAR + 6].map((y, i) => {
    const w = 150 + i * 70;
    return ink([[SIG.x + 26 - w / 2, y + 1], [SIG.x + 26 + w / 2, y + 1]], 0.4, 2.6, 0.4, 2);
  }), 0.85);

  /* ---- the rail signal on the far wall: the one hot accent ---- */
  glow(p, { id: 'work-sig-glow', kind: 'signal', cx: SIG.x + 26, cy: SIG.y + 34, r: 170, ry: 150 });
  p.fill('ink', [rect(SIG.x + 20, SIG.y + 110, 12, PARAPET - SIG.y - 104), rect(SIG.x - 8, SIG.y - 6, 68, 120)]);
  p.fill('mid', rect(SIG.x - 4, SIG.y - 2, 4, 112), 0.9);
  p.fill('accent', rect(SIG.x + 8, SIG.y + 10, 36, 36));
  p.fill('signaloff', rect(SIG.x + 8, SIG.y + 62, 36, 36));
  p.fill('ink', [
    poly([[SIG.x + 2, SIG.y + 8], [SIG.x + 50, SIG.y + 8], [SIG.x + 58, SIG.y - 2], [SIG.x - 6, SIG.y - 2]]),
    poly([[SIG.x + 2, SIG.y + 60], [SIG.x + 50, SIG.y + 60], [SIG.x + 58, SIG.y + 50], [SIG.x - 6, SIG.y + 50]]),
  ]);
  p.fill('figure', poly([[SIG.x + 11, SIG.y + 13], [SIG.x + 20, SIG.y + 13], [SIG.x + 11, SIG.y + 24]]), 0.4);

  /* ---- the train on the near track: drawn off frame to the right; CSS runs it along the track with the scroll ---- */
  p.open('class="sec-work__train"');
  train(p, TRAIN_X0);
  p.close();

  /* ---- canopy underside: coffers, ribs, fascia (the viaduct piece seen from below reads as a roof) ---- */
  viaduct(p, { top0: [-240, -260], top1: [1840, -300], bot0: [-240, 132], bot1: [1840, 104], ribs: 11 });
  // fluorescent tubes along the platform, hung under the fascia, one of them dead
  const tubes: string[] = [], dead: string[] = [], hangers: string[] = [];
  for (let i = 0, x = -180; x < 1800; i++, x += 236) {
    const y = lerp(206, 178, (x + 240) / 2080);
    (i === 4 ? dead : tubes).push(rect(x, y, 150, 9));
    hangers.push(rect(x + 18, y - 26, 3, 26), rect(x + 128, y - 26, 3, 26));
    p.fill('ink', rect(x - 6, y - 4, 162, 6));
  }
  p.fill('ink', hangers).fill('corridor', tubes).fill('mid', dead);

  /* ---- platform screen doors: half-height, glass between ink posts ---- */
  const posts: string[] = [], postLit: string[] = [], glass: string[] = [], frames: string[] = [];
  for (let x = -220; x < 1840; x += 172) {
    posts.push(rect(x, DOOR_TOP - 6, 18, EDGE - DOOR_TOP + 10));
    postLit.push(rect(x + 2, DOOR_TOP, 3, EDGE - DOOR_TOP));
    glass.push(rect(x + 18, DOOR_TOP + 10, 154, EDGE - DOOR_TOP - 22));
    frames.push(rect(x + 92, DOOR_TOP + 10, 4, EDGE - DOOR_TOP - 22));
  }
  p.fill('glass', glass, 0.12).fill('ink', frames, 0.8);
  p.fill('ink', posts).fill('lit', postLit, 0.8);
  p.fill('mid', rect(-240, DOOR_TOP - 8, 2080, 12)).fill('rim', rect(-240, DOOR_TOP - 8, 2080, 3), 0.8);
  p.fill('ink', ink([[-240, DOOR_TOP + 4], [800, DOOR_TOP + 4], [1840, DOOR_TOP + 4]], 3, 4, 3, 2));

  /* ---- platform floor: coping, tactile strip, tiles in perspective ---- */
  p.fill('body', rect(-240, EDGE, 2080, 400));
  p.fill('lit', rect(-240, EDGE, 2080, 8)).fill('ink', rect(-240, EDGE + 8, 2080, 5));
  p.fill('mid', rect(-240, EDGE + 26, 2080, 22));
  const dots: string[] = [];
  for (let x = -236; x < 1840; x += 14) dots.push(rect(x, EDGE + 31, 6, 4), rect(x + 7, EDGE + 40, 6, 4));
  p.fill('lit', dots, 0.55);
  const tiles: string[] = [];
  for (const y of [EDGE + 82, EDGE + 136]) tiles.push(rect(-240, y, 2080, 3));
  for (let x = -200; x < 1900; x += 150) tiles.push(poly([[x, EDGE + 48], [x + 2, EDGE + 48], [x + (x - 800) * 0.5 + 2, 1240], [x + (x - 800) * 0.5, 1240]]));
  p.fill('deep', tiles, 0.6);
  // the tubes' reflections on the polished floor
  reflections(p, [
    { x: 300, tone: 'corridor', w: 30 }, { x: 900, tone: 'corridor', w: 30 }, { x: 1560, tone: 'corridor', w: 24 },
    { x: SIG.x + 26, tone: 'accent', w: 26 },
  ], EDGE + 52, 1120, 23);

  /* ---- canopy columns: a slim one mid-frame, a big near one at the right where the art stays clear ---- */
  column(p, 660, 168, EDGE + 120, 62);
  column(p, 1420, 162, EDGE + 190, 122);
  p.close();
  return p.toString();
}

/** A round canopy column from the fascia to the floor, with a bracket head and a base plinth. */
function column(p: Painter, x: number, top: number, base: number, w: number) {
  pier(p, { topL: [x, top], topR: [x + w, top - 3], baseL: [x - 6, base], baseR: [x + w + 6, base], head: false });
  // bracket collar under the fascia and a steel base shoe
  const collar: Pt[] = [[x - 14, top], [x + w + 14, top - 4], [x + w + 8, top + 34], [x - 8, top + 36]];
  p.fill('mid', poly(collar)).fill('lit', quad(collar[0], mix(collar[0], collar[1], 0.18), mix(collar[3], collar[2], 0.18), collar[3]), 0.9);
  p.fill('ink', ink([collar[3], collar[2]], 3, 4, 3, 2));
  p.fill('ink', poly([[x - 16, base - 40], [x + w + 16, base - 42], [x + w + 22, base + 30], [x - 22, base + 30]]));
  p.fill('lit', rect(x - 12, base - 36, 6, 60), 0.7);
}

/** where the train's cab starts (just off the right of the set); CSS translates the group along the rolled track */
export const TRAIN_X0 = 1720;
const CAR = 600, GAP = 18, CARS = 5;
/** train body heights (rolled frame): roof, waist line, sill; the platform doors cover its lower third */
const ROOF = 516, BODY = 532, SILL = 754;

/** A five-car train, cab on the left (it runs right to left). Lit windows with a few standing riders,
 *  paired doors, a cold livery band and the under-frame in ink. Every tone batched once for a small DOM. */
function train(p: Painter, x0: number) {
  const r = rng(305);
  const roof: string[] = [], body: string[] = [], lit: string[] = [], mid: string[] = [], deep: string[] = [];
  const win: string[] = [], riders: string[] = [], livery: string[] = [], inkd: string[] = [], lamp: string[] = [], glassd: string[] = [];
  for (let c = 0; c < CARS; c++) {
    const x = x0 + c * (CAR + GAP), x1 = x + CAR;
    roof.push(rect(x + 6, ROOF, CAR - 12, BODY - ROOF));
    body.push(rect(x, BODY, CAR, SILL - BODY));
    lit.push(rect(x, BODY, CAR, 6));
    // half-tone lower body under the waist line (cel step), core shadow at the sill
    mid.push(rect(x, 676, CAR, SILL - 676));
    deep.push(rect(x, SILL - 14, CAR, 14));
    livery.push(rect(x, 664, CAR, 9));
    // three door pairs and four window bays between them
    const doors = [0.16, 0.5, 0.84].map((u) => x + u * CAR);
    for (const d of doors) {
      mid.push(rect(d - 44, 548, 88, SILL - 556));
      glassd.push(rect(d - 36, 566, 30, 70), rect(d + 6, 566, 30, 70));
      inkd.push(rect(d - 2, 548, 4, SILL - 556), rect(d - 46, 546, 3, SILL - 552), rect(d + 43, 546, 3, SILL - 552));
    }
    const bays = [[x + 14, doors[0] - 56], [doors[0] + 56, doors[1] - 56], [doors[1] + 56, doors[2] - 56], [doors[2] + 56, x1 - 14]];
    for (const [a, b] of bays) {
      if (b - a < 30) continue;
      win.push(rect(a, 566, b - a, 74));
      inkd.push(rect(a, 640, b - a, 4));
      // riders: heads and shoulders against the lit glass, some bays empty
      for (let k = 0; k < 3; k++) {
        if (r() < 0.45) continue;
        const hx = a + 18 + r() * (b - a - 36), hy = 594 + r() * 8;
        riders.push(ellipse(hx, hy, 9, 11, 10),
          poly([[hx - 8, hy + 10], [hx + 8, hy + 10], [hx + 24, hy + 22], [hx + 28, 640], [hx - 28, 640], [hx - 24, hy + 22]]));
      }
    }
    // gangway between cars, under-frame and bogies
    if (c < CARS - 1) inkd.push(rect(x1, BODY + 16, GAP, SILL - BODY - 20));
    inkd.push(rect(x + 10, SILL, CAR - 20, 22));
    for (const u of [0.14, 0.86]) inkd.push(poly([[x + u * CAR - 70, SILL + 14], [x + u * CAR + 70, SILL + 14], [x + u * CAR + 58, SILL + 36], [x + u * CAR - 58, SILL + 36]]));
    inkd.push(ink([[x, ROOF + 2], [x1, ROOF + 2]], 3, 4, 3, 2), ink([[x, SILL], [x1, SILL]], 4, 5, 4, 2), rect(x - 2, ROOF, 5, SILL - ROOF), rect(x1 - 3, ROOF, 5, SILL - ROOF));
  }
  // the cab: a raked nose on the leading (left) end, windscreen, headlight
  const nose: Pt[] = [[x0, ROOF + 4], [x0 - 54, 566], [x0 - 72, 700], [x0 - 70, SILL], [x0, SILL]];
  body.push(poly(nose));
  glassd.push(poly([[x0 - 8, BODY + 12], [x0 - 48, 572], [x0 - 58, 640], [x0 - 8, 640]]));
  lamp.push(poly([[x0 - 66, 690], [x0 - 34, 688], [x0 - 34, 702], [x0 - 68, 704]]));
  inkd.push(ink([[x0, ROOF + 4], [x0 - 54, 566], [x0 - 72, 700], [x0 - 70, SILL]], 3, 5, 6, 3));
  p.fill('deep', roof).fill('body', body).fill('mid', mid).fill('deep', deep).fill('lit', lit, 0.9);
  p.fill('rim', livery, 0.75).fill('corridor', win, 0.62).fill('deep', riders, 0.92).fill('glass', glassd, 0.55).fill('lamp', lamp);
  p.fill('ink', inkd);
}
