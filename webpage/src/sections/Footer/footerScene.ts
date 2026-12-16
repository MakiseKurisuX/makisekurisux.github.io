/* The footer shot: back at street level, standing at the kerb. The crossing runs away from the camera
   to the far kerb, where the hero's signal has finally changed: the walking figure is lit.
   Three plates in one 1600 x 1000 set. The signal's two states are tagged groups
   (.sec-footer__stop / .sec-footer__go); the walking state is the static default. */

import { Painter, Tone } from '../../foundation/art/painter';
import { ink, poly, rect, ellipse, lerp, rng } from '../../foundation/art/ink';
import { sky, farBlocks, streetLamp, glow, reflections, cables } from '../../foundation/art/pieces';

/** far kerb line (the road ends here) */
const FAR = 560;
/** crossing signal head: top-left corner and scale (the hero's housing is 60 x 120 at s = 1) */
const SIG = { x: 372, y: 150, s: 1.85 };
const SIG_CX = SIG.x + 30 * SIG.s;
const LAMP = { x: 150, base: FAR - 10, top: 188, armTo: 300, armY: 214 };

const STOP = 'class="sec-footer__stop"';
const GO = 'class="sec-footer__go"';

export function skyPlate(): string {
  const p = new Painter();
  sky(p, { w: 1600, h: 1000, seed: 12, gradientId: 'footer-sky', bands: [150, 280, 400] });
  farBlocks(p, { x0: -40, x1: 1660, ground: FAR - 8, minH: 110, maxH: 300, seed: 61, lit: 0.12 });
  return p.toString();
}

/** the crossing pictograms, drawn for this site in the hero signal's family (s = signal scale, lens origin x,y) */
function standing(X: (v: number) => number, Y: (v: number) => number, s: number): string[] {
  return [
    ellipse(X(30), Y(17), 4.6 * s, 4.6 * s, 14),
    poly([[X(22), Y(24)], [X(38), Y(24)], [X(39.5), Y(27)], [X(39.5), Y(39)], [X(36.5), Y(39)], [X(36.5), Y(29)], [X(35), Y(29)], [X(35), Y(51)], [X(31), Y(51)], [X(31), Y(39)], [X(29), Y(39)], [X(29), Y(51)], [X(25), Y(51)], [X(25), Y(29)], [X(23.5), Y(29)], [X(23.5), Y(39)], [X(20.5), Y(39)], [X(20.5), Y(27)]]),
  ];
}
/** lit walking figure: a longer stride than the hero's unlit one, leaning into the step, rear arm swung back */
function walking(X: (v: number) => number, Y: (v: number) => number, s: number): string[] {
  return [
    ellipse(X(32.5), Y(71.5), 4.4 * s, 4.4 * s, 14),
    // torso leaning forward
    poly([[X(27.5), Y(78)], [X(35), Y(78)], [X(36), Y(93)], [X(28), Y(93)]]),
    // front arm reaching forward and down
    poly([[X(33.5), Y(78.5)], [X(36), Y(78.5)], [X(42), Y(88)], [X(39.5), Y(89.5)]]),
    // rear arm swung back
    poly([[X(27.5), Y(79)], [X(30), Y(80)], [X(24.5), Y(90)], [X(22), Y(88.5)]]),
    // front leg stepping out
    poly([[X(32), Y(92)], [X(36), Y(92)], [X(42.5), Y(105)], [X(45), Y(105)], [X(45), Y(108)], [X(39.5), Y(108)]]),
    // rear leg pushing off
    poly([[X(28), Y(92)], [X(32), Y(92)], [X(25), Y(108)], [X(18), Y(108)], [X(18.5), Y(105.5)], [X(22), Y(105)]]),
  ];
}

/** the other frame of the walk cycle: the passing pose, legs scissored close, arms in (the lit figure
 *  alternates between this and `walking` for a few steps after the change, like a real crossing) */
function passing(X: (v: number) => number, Y: (v: number) => number, s: number): string[] {
  return [
    ellipse(X(31.5), Y(71.5), 4.4 * s, 4.4 * s, 14),
    poly([[X(27), Y(78)], [X(34.5), Y(78)], [X(35), Y(93)], [X(27.5), Y(93)]]),
    // arms close to the body, one slightly forward
    poly([[X(33), Y(78.5)], [X(35.5), Y(79)], [X(37.5), Y(90)], [X(35), Y(90.5)]]),
    poly([[X(27), Y(79)], [X(29.5), Y(79.5)], [X(28), Y(90.5)], [X(25.5), Y(90)]]),
    // front leg straight down, rear leg bent back
    poly([[X(31), Y(92)], [X(35), Y(92)], [X(35.5), Y(105)], [X(39.5), Y(105)], [X(39.5), Y(108)], [X(31.5), Y(108)]]),
    poly([[X(27.5), Y(92)], [X(31.5), Y(92)], [X(29.5), Y(100)], [X(26), Y(108)], [X(22), Y(108)], [X(25.5), Y(99)]]),
  ];
}

/** the crossing's beep, as a wordless jagged bubble with a note in it, beside the head (shown on walk) */
function beep(p: Painter, x: number, y: number) {
  const out = [[x - 52, y - 40], [x + 6, y - 50], [x + 58, y - 38], [x + 64, y + 4], [x + 50, y + 40], [x - 6, y + 46], [x - 30, y + 40], [x - 62, y + 58], [x - 46, y + 30], [x - 60, y + 2]] as [number, number][];
  const inn = out.map(([a, b]) => [x + (a - x) * 0.86, y + (b - y) * 0.84] as [number, number]);
  p.fill('ink', poly(out)).fill('figure', poly(inn));
  // a quaver: head, stem, flag
  p.fill('ink', [
    ellipse(x - 10, y + 18, 13, 9.5, 12),
    poly([[x - 0.5, y + 16], [x + 5, y + 16], [x + 5, y - 30], [x - 0.5, y - 30]]),
    poly([[x + 5, y - 30], [x + 26, y - 14], [x + 22, y - 2], [x + 5, y - 14]]),
  ]);
}

export function streetPlate(): string {
  const p = new Painter();
  const r = rng(73);
  // far pavement: lit kerb edge, then the road
  p.fill('mid', rect(-100, FAR - 22, 1800, 26));
  p.fill('lit', ink([[-100, FAR - 22], [1700, FAR - 22]], 2, 3, 2, 2), 0.8);
  p.fill('ink', ink([[-100, FAR + 2], [1700, FAR + 2]], 4, 5, 4, 2));
  // guard rail along the far pavement: posts and a top rail, broken at the crossing
  const posts: string[] = [];
  for (const [a, b] of [[-80, 380], [800, 1700]]) {
    for (let x = a; x <= b; x += 64) posts.push(rect(x, FAR - 58, 5, 40));
    posts.push(ink([[a, FAR - 58], [b, FAR - 58]], 5, 5, 5, 2), ink([[a, FAR - 36], [b, FAR - 36]], 3, 3, 3, 2));
  }
  p.fill('ink', posts);
  p.fill('rim', [ink([[-80, FAR - 61], [380, FAR - 61]], 1, 2, 1, 2), ink([[800, FAR - 61], [1700, FAR - 61]], 1, 2, 1, 2)], 0.55);
  // the road
  p.fill('wet', rect(-100, FAR + 4, 1800, 1100 - FAR));

  // zebra crossing: equal stripes in world depth, projected (y = H + K / z); edges converge on the far kerb
  const H = 470, K = 530, near = [150, 1010], far = [430, 770];
  const yz = (d: number) => H + K / (1 + d);
  const xAt = (y: number, side: 0 | 1) => lerp(far[side], near[side], (y - FAR) / (1000 - FAR));
  const stripes: string[] = [], sheen: string[] = [];
  for (let d = 0.05; d < 4.85; d += 0.56) {
    const y0 = yz(d), y1 = yz(d + 0.28);
    if (y1 < FAR + 6) break;
    stripes.push(poly([[xAt(y0, 0), y0], [xAt(y0, 1), y0], [xAt(y1, 1), y1], [xAt(y1, 0), y1]]));
    sheen.push(ink([[xAt(y1, 0) + 6, y1 + 1], [xAt(y1, 1) - 6, y1 + 1]], 0.6, 2.2, 0.6, 2));
  }
  p.fill('cloth2', stripes, 0.42).fill('lit', sheen, 0.6);
  // puddles over the paint: the road is still wet, so stripes break up where water stands
  const pools: string[] = [];
  for (let i = 0; i < 9; i++) {
    const cy = lerp(FAR + 30, 990, r() * r() * 0.6 + r() * 0.4), k = (cy - FAR) / 440;
    const cx = lerp(-60, 1660, r()), w = (90 + r() * 200) * (0.5 + k), h = (5 + r() * 9) * (0.5 + k);
    pools.push(poly([[cx - w / 2, cy], [cx - w * 0.3, cy - h], [cx + w * 0.35, cy - h * 0.8], [cx + w / 2, cy + 2], [cx + w * 0.2, cy + h * 0.7], [cx - w * 0.25, cy + h * 0.6]]));
  }
  p.fill('puddle', pools, 0.85);
  // a long puddle under the signal that catches its reflection
  p.fill('puddle', poly([[SIG_CX - 150, 700], [SIG_CX - 40, 676], [SIG_CX + 120, 684], [SIG_CX + 170, 712], [SIG_CX + 60, 760], [SIG_CX - 110, 748]]), 0.9);

  // last drips: two rings spreading on the long puddle (animated in CSS; still rings in the still frame)
  p.raw(`<g class="sec-footer__ripples"><ellipse class="sec-footer__ripple" cx="${SIG_CX + 20}" cy="716" rx="62" ry="9"/><ellipse class="sec-footer__ripple sec-footer__ripple--2" cx="${SIG_CX - 70}" cy="731" rx="48" ry="7"/></g>`);
  // traffic on the far lane while the signal is red: long-exposure light trails (only in the stop state)
  p.open(STOP + ' data-trails');
  const trails: [Tone, number, number, number][] = [['warm', FAR + 18, 620, 10], ['lamp', FAR + 34, 820, 7], ['warm', FAR + 52, 540, 12]];
  trails.forEach(([tone, y, len, w], i) => {
    p.open(`class="sec-footer__car sec-footer__car--${i + 1}"`);
    p.fill(tone, ink([[-len, y], [-len * 0.4, y - 1], [0, y]], 0.4, w * 0.6, w, 2), 0.9);
    p.fill('lamp', ink([[-len * 0.7, y], [0, y]], 0.2, w * 0.2, w * 0.38, 2));
    p.fill(tone, ink([[-len * 0.55, y + w + 4], [0, y + w + 3]], 0.3, 2, 3.4, 2), 0.55);
    p.close();
  });
  p.close();

  // broken reflections straight under each light; the signal's swaps with its state
  reflections(p, [
    { x: LAMP.armTo, tone: 'lamp', w: 46 },
    { x: 1180, tone: 'warm', w: 12 },
    { x: 1420, tone: 'corridor', w: 14 },
  ], FAR + 8, 1000, 29);
  p.open(STOP);
  reflections(p, [{ x: SIG_CX, tone: 'accent', w: 44 }], FAR + 8, 1000, 41);
  p.close();
  p.open(GO);
  reflections(p, [{ x: SIG_CX, tone: 'rim', w: 44 }], FAR + 8, 1000, 41);
  p.close();

  // lamp on the far pavement (light comes from the left)
  glow(p, { id: 'footer-lamp-glow', kind: 'lamp', cx: LAMP.armTo, cy: LAMP.armY + 30, r: 280, ry: 260 });
  streetLamp(p, LAMP);

  // signal pole, then the head
  const s = SIG.s, X = (v: number) => SIG.x + v * s, Y = (v: number) => SIG.y + v * s;
  p.open(STOP);
  glow(p, { id: 'footer-sig-stop', kind: 'signal', cx: SIG_CX, cy: Y(32), r: 150, ry: 160 });
  p.close();
  p.open(GO);
  p.raw(`<defs><radialGradient id="footer-sig-go"><stop offset="0" class="sec-footer__gs"/><stop offset="0.45" class="sec-footer__gs" stop-opacity="0.4"/><stop offset="1" class="sec-footer__gs" stop-opacity="0"/></radialGradient></defs><ellipse cx="${SIG_CX}" cy="${Math.round(Y(90))}" rx="150" ry="160" fill="url(#footer-sig-go)"/>`);
  p.close();
  p.fill('ink', ink([[X(-8), FAR - 6], [X(-7), Y(60)], [X(-6), Y(-30)]], 16, 13, 11, 2));
  p.fill('rim', ink([[X(-12), FAR - 8], [X(-11), Y(60)], [X(-10), Y(-26)]], 3, 2.5, 1.5, 2), 0.8);
  p.fill('ink', [rect(X(-12), Y(18), 16 * s, 8 * s), rect(X(-12), Y(90), 16 * s, 8 * s)]);
  // housing with a hard rim on the lamp side, both lenses dark
  p.fill('ink', rect(X(0), Y(0), 60 * s, 120 * s));
  p.fill('mid', rect(X(2), Y(2), 4 * s, 116 * s), 0.9);
  p.fill('signaloff', rect(X(7), Y(8), 46 * s, 48 * s));
  p.fill('deep', rect(X(7), Y(64), 46 * s, 48 * s));
  // unlit pictograms, barely there on the dark lenses
  p.fill('deep', standing(X, Y, s), 0.9);
  p.fill('mid', walking(X, Y, s), 0.55);
  // state: stop (red lens lit, standing figure)
  p.open(STOP);
  p.fill('accent', rect(X(7), Y(8), 46 * s, 48 * s)).fill('figure', standing(X, Y, s));
  p.fill('figure', poly([[X(9), Y(10)], [X(18), Y(10)], [X(9), Y(22)]]), 0.35);
  p.close();
  // state: go (walking figure lit cold on the dark lens; the red lens is dead)
  p.open(GO);
  p.open('class="sec-footer__w1"');
  p.fill('rim', walking(X, Y, s), 1, 'sec-footer__lit');
  p.close();
  p.open('class="sec-footer__w2"');
  p.fill('rim', passing(X, Y, s), 1, 'sec-footer__lit');
  p.close();
  p.fill('rim', poly([[X(9), Y(66)], [X(18), Y(66)], [X(9), Y(78)]]), 0.3, 'sec-footer__lit');
  p.close();
  // visor hoods: hard ink wedges over each lens
  p.fill('ink', [poly([[X(3), Y(6)], [X(57), Y(6)], [X(63), Y(-4)], [X(-3), Y(-4)]]), poly([[X(3), Y(62)], [X(57), Y(62)], [X(63), Y(52)], [X(-3), Y(52)]])]);
  // the beep bubble beside the head, on walk only
  p.open(GO);
  p.open('class="sec-footer__beep"');
  beep(p, X(60) + 92, Y(58));
  p.close();
  p.close();
  return p.toString();
}

/** near kerb under the camera, and the near signal pole cropped at the left edge */
export function kerbPlate(): string {
  const p = new Painter();
  // overhead cables from the near pole, sagging across the sky
  cables(p, [
    { pts: [[40, 120], [520, 210], [1100, 196], [1700, 90]], w: 5 },
    { pts: [[40, 160], [560, 262], [1120, 246], [1700, 140]], w: 3.4 },
    { pts: [[40, 60], [700, 96], [1700, -20]], w: 2.6 },
  ]);
  p.fill('ink', [rect(560, 252, 10, 22), rect(1240, 222, 10, 20)]);
  const T0 = 772, T1 = 738, yAt = (x: number) => lerp(T0, T1, (x + 100) / 1800);
  p.fill('body', poly([[-100, T0], [1700, T1], [1700, 1100], [-100, 1100]]));
  p.fill('deep', poly([[-100, T0 + 30], [1700, T1 + 30], [1700, 1100], [-100, 1100]]));
  p.fill('lit', ink([[-100, T0], [1700, T1]], 3, 5, 3, 2), 0.85);
  p.fill('ink', ink([[-100, T0 + 30], [1700, T1 + 30]], 5, 7, 5, 2));
  // kerb joints
  const joints: string[] = [];
  for (let x = 40; x < 1700; x += 210) joints.push(ink([[x, yAt(x)], [x - 6, yAt(x) + 90]], 3, 4, 2, 2));
  p.fill('ink', joints);
  // drain grate in the kerb with a hard highlight
  p.fill('ink', poly([[1240, yAt(1240) + 4], [1400, yAt(1400) + 2], [1406, yAt(1400) + 26], [1234, yAt(1240) + 30]]));
  p.fill('lit', [rect(1252, yAt(1252) + 8, 140, 2), rect(1250, yAt(1252) + 17, 144, 2)], 0.55);
  // near pole: a dark frame edge on the left, rim lit by the far lamp
  p.fill('ink', poly([[-40, -60], [58, -60], [76, 1100], [-40, 1100]]));
  p.fill('rim', ink([[60, -60], [68, 500], [77, 1100]], 2, 3.5, 5, 3), 0.75);
  p.fill('ink', [rect(-40, 520, 110, 26), rect(-40, 556, 104, 10)]);
  return p.toString();
}
