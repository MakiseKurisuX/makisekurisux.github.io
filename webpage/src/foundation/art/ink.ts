/* Drawing primitives for the painted backgrounds.
   Everything returns SVG path data in a 1600 x 1000 "set" coordinate space (or whatever viewBox a piece uses).
   Shapes are flat cel tones with hard edges; lines are filled outlines with variable width (ink()). */

export type Pt = [number, number];

/** Deterministic PRNG (mulberry32). Same seed, same drawing, on every load. */
export function rng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round to 0.1 to keep path strings short. */
export const f = (n: number) => Math.round(n * 10) / 10;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Signed area (positive = clockwise on screen, y down). */
function area(pts: Pt[]): number {
  let a = 0;
  for (let i = 0, n = pts.length; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

/**
 * Closed polygon. Winding is normalised to clockwise so that many shapes of one tone can be merged
 * into a single <path> (nonzero fill rule): overlaps union instead of punching holes.
 */
export function poly(pts: Pt[]): string {
  const q = area(pts) < 0 ? pts.slice().reverse() : pts;
  return 'M' + q.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
}

/** Axis-aligned rectangle. */
export function rect(x: number, y: number, w: number, h: number): string {
  return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
}

/** Quad from four corners (any order around the shape). */
export const quad = (a: Pt, b: Pt, c: Pt, d: Pt) => poly([a, b, c, d]);

/** Ellipse as a path (so it can merge with other paths of the same tone). */
export function ellipse(cx: number, cy: number, rx: number, ry: number = rx, n = 18): string {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return poly(pts);
}

/** Catmull-Rom resample through control points. */
export function smooth(pts: Pt[], seg = 8): Pt[] {
  if (pts.length < 3) {
    const out: Pt[] = [];
    for (let i = 0; i <= seg; i++) out.push(mix(pts[0], pts[1], i / seg));
    return out;
  }
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Variable-width ink stroke, drawn as a filled outline.
 * w0 = width at the start, w1 = width at the middle (pressure), w2 = width at the end.
 * Tapered ends (small w0/w2) read as brush ink; equal widths read as a ruled line.
 */
export function ink(pts: Pt[], w0: number, w1: number, w2: number, seg = 8): string {
  const p = smooth(pts, seg), n = p.length, left: Pt[] = [], right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const m = Math.hypot(nx, ny) || 1;
    nx /= m; ny /= m;
    const t = i / (n - 1);
    const w = t < 0.5 ? w0 + (w1 - w0) * Math.sin(t * Math.PI) : w2 + (w1 - w2) * Math.sin(t * Math.PI);
    left.push([p[i][0] + (nx * w) / 2, p[i][1] + (ny * w) / 2]);
    right.push([p[i][0] - (nx * w) / 2, p[i][1] - (ny * w) / 2]);
  }
  return poly(left.concat(right.reverse()));
}

/** Straight ruled ink line with optional taper: shorthand for ink([a,b], ...). */
export const line = (a: Pt, b: Pt, w: number, taper = 1) => ink([a, b], w * taper, w, w * taper, 2);
