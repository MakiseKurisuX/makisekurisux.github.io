import { RefObject, useCallback, useLayoutEffect, useState } from 'react';
import { OPENING_SESSION_KEY } from '../../content';
import { POI } from './heroScene';
import { Pt } from '../../foundation/art/ink';

/* The opening (2.3 s): three hard-cut inserts (signal, block, lamp), each cut sliced by an ink slash,
   a smash cut to the wide frame with the one flash, the title letters slamming home one by one,
   and the message thread arriving from the avatar as the final beat.
   - starts only if <html data-opening="play"> was set before first paint (first visit this session,
     motion allowed, no #hash deep link), so the settled frame never flashes first;
   - transforms/opacity only; text and controls are readable and clickable throughout (letters and bubbles
     are in place from frame 0 and only punch; the slashes and the camera live behind the content);
   - exactly one full-frame flash (one accent frame, ~55 ms); the slashes are ink, inside the same dark key;
   - skippable by the Skip button, any click/tap, wheel, touch-drag, scrolling, or Escape;
   - when it ends (or is skipped) every animation is cancelled, so nothing keeps holding a style.
   Without the opening, the thread still arrives once (a short beat) when motion is allowed. */

export const OPENING_MS = 2300;
const ms = (t: number) => t / OPENING_MS;
const CUT1 = 500, CUT2 = 960, IMPACT_MS = 1320;
const IMPACT = ms(IMPACT_MS);
const SHOTS: { p: Pt; s: number; a: number; b: number; ax: number; ay: number }[] = [
  { p: POI.signal, s: 3.3, a: 0, b: ms(CUT1), ax: 0.64, ay: 0.5 },
  { p: POI.block, s: 2.3, a: ms(CUT1), b: ms(CUT2), ax: 0.6, ay: 0.46 },
  { p: POI.lamp, s: 2.7, a: ms(CUT2), b: IMPACT, ax: 0.6, ay: 0.44 },
];
/** the thread beat, relative to its start: wire segment i draws, then bubble i pops */
const BEAT = { react: 0, wire: 60, step: 120, pop: 300, draw: 90 };

type Frames = Keyframe[];
/** Keyframes that hold `from` until `at` ms, play `frames` over `dur` ms, then hold the last frame (total = len ms). */
function seq(len: number, at: number, dur: number, from: Keyframe, frames: Frames): Frames {
  const a = Math.max(0, at / len), b = Math.min(1, (at + dur) / len);
  const out: Frames = [];
  if (a > 0) out.push({ ...from, offset: 0 }, { ...from, offset: Math.max(0, a - 0.0005), easing: 'steps(1, end)' });
  frames.forEach((f, i) => {
    const o = frames.length === 1 ? a : a + ((b - a) * ((f.offset as number | undefined) ?? i / (frames.length - 1)));
    out.push({ ...f, offset: Math.min(1, o) });
  });
  if (b < 1) out.push({ ...frames[frames.length - 1], offset: 1, easing: 'linear' });
  return out;
}

const POP: Frames = [
  { scale: '0.72 0.5', rotate: '-5deg', offset: 0, easing: 'cubic-bezier(0.05, 0.9, 0.1, 1)' },
  { scale: '1.07 1.12', rotate: '2deg', offset: 0.42, easing: 'cubic-bezier(0.3, 1.55, 0.5, 1)' },
  { scale: '1 1', rotate: '0deg', offset: 1 },
];
const DRAW: Frames = [
  { transform: 'scale(0)', offset: 0, easing: 'cubic-bezier(0.05, 0.9, 0.1, 1)' },
  { transform: 'scale(1)', offset: 1 },
];
const SLAM: Frames = [
  { transform: 'translate(0.06em, -0.3em) scale(1.4) rotate(-8deg)', offset: 0, easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)' },
  { transform: 'translate(0, 0.05em) scale(0.9, 1.06)', offset: 0.42, easing: 'cubic-bezier(0.3, 1.55, 0.5, 1)' },
  { transform: 'none', offset: 1 },
];

/** Queue the thread's arrival on `anims`, starting at `t0` ms inside an animation of `len` ms. */
function threadBeat(hero: HTMLElement, anims: Animation[], t0: number, len: number) {
  const opt: KeyframeAnimationOptions = { duration: len, fill: 'both' };
  const react = hero.querySelector('.hero__react');
  if (react) anims.push(react.animate(seq(len, t0 + BEAT.react, 340, { scale: '0', rotate: '0deg' }, [
    { scale: '0', rotate: '-30deg', offset: 0, easing: 'cubic-bezier(0.05, 0.9, 0.1, 1)' },
    { scale: '1.25', rotate: '8deg', offset: 0.4, easing: 'cubic-bezier(0.3, 1.55, 0.5, 1)' },
    { scale: '1', rotate: '0deg', offset: 1 },
  ]), opt));
  hero.querySelectorAll('.hero__wire-seg').forEach((g, i) => {
    anims.push(g.animate(seq(len, t0 + BEAT.wire + i * BEAT.step, BEAT.draw, { transform: 'scale(0)' }, DRAW), opt));
  });
  hero.querySelectorAll('.hero__line').forEach((li, i) => {
    anims.push(li.animate(seq(len, t0 + BEAT.wire + BEAT.draw - 30 + i * BEAT.step, BEAT.pop, { scale: '1 1', rotate: '0deg' }, POP), opt));
  });
}

export function useOpening(heroRef: RefObject<HTMLElement | null>) {
  const [playing, setPlaying] = useState(() => document.documentElement.getAttribute('data-opening') === 'play');
  const [anims] = useState<Animation[]>(() => []);

  const finish = useCallback(() => {
    anims.forEach((a) => { try { a.cancel(); } catch { /* gone */ } });
    anims.length = 0;
    document.documentElement.removeAttribute('data-opening');
    setPlaying(false);
  }, [anims]);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof hero.animate !== 'function') { if (playing) finish(); return; }

    // No opening: the thread still arrives once, if motion is on and the hero is what the visitor sees.
    if (!playing) {
      if (document.documentElement.getAttribute('data-motion') !== 'full' || window.scrollY > hero.offsetHeight * 0.5) return;
      const beat: Animation[] = [];
      threadBeat(hero, beat, 180, 1200);
      const done = () => beat.forEach((a) => { try { a.cancel(); } catch { /* gone */ } });
      Promise.all(beat.map((a) => a.finished)).then(done, () => {});
      return done;
    }

    try { sessionStorage.setItem(OPENING_SESSION_KEY, 'true'); } catch { /* no storage: plays each load */ }

    const layer = hero.querySelector<HTMLElement>('.hero__scene .et-layer');
    const art = hero.querySelector<SVGElement>('.hero__scene .et-art');
    const cams = Array.from(hero.querySelectorAll<HTMLElement>('.hero__cam'));
    if (!layer || !art || !cams.length) { finish(); return; }
    // map a viewBox point to layer-local px: each plate is a 1600x1000 'xMidYMid slice' svg,
    // possibly widened and shifted left by the stage shift (see Hero.css)
    const W = layer.offsetWidth, H = layer.offsetHeight;
    const cs = getComputedStyle(art);
    const aL = parseFloat(cs.left) || 0, aW = parseFloat(cs.width) || W;
    const s = Math.max(aW / 1600, H / 1000), ox = aL + (aW - 1600 * s) / 2, oy = (H - 1000 * s) / 2;
    const T = (p: Pt, k: number, ax: number, ay: number) => {
      const x = ox + p[0] * s, y = oy + p[1] * s;
      return `translate(${(W * ax - k * x).toFixed(1)}px, ${(H * ay - k * y).toFixed(1)}px) scale(${k})`;
    };
    const kf: Keyframe[] = [];
    SHOTS.forEach((sh) => {
      kf.push({ offset: sh.a, transform: T(sh.p, sh.s, sh.ax, sh.ay), easing: 'linear' });
      kf.push({ offset: sh.b - 0.0005, transform: T(sh.p, sh.s * 1.08, sh.ax, sh.ay), easing: 'steps(1, end)' });
    });
    kf.push({ offset: IMPACT, transform: 'translate(0px, 0px) scale(1.05)', easing: 'cubic-bezier(.1,.9,.2,1)' });
    kf.push({ offset: ms(IMPACT_MS + 420), transform: 'translate(0px, 0px) scale(1)' });
    kf.push({ offset: 1, transform: 'translate(0px, 0px) scale(1)' });
    const L = OPENING_MS;
    const opt: KeyframeAnimationOptions = { duration: L, fill: 'both' };
    const run = (el: Element | null, frames: Keyframe[], o: KeyframeAnimationOptions = opt) => { if (el) anims.push(el.animate(frames, o)); };
    const hold = (v: Keyframe, at: number): Keyframe[] => [{ ...v, offset: 0 }, { ...v, offset: at - 0.001, easing: 'steps(1, end)' }];

    cams.forEach((c) => run(c, kf));

    // ink slashes: a blade drawn across the frame just before each cut, gone just after it
    const slash = (el: Element | null, cut: number, angle: number) => run(el, seq(L, cut - 110, 250, { transform: `rotate(${angle}deg) scale(0, 1)` }, [
      { transform: `rotate(${angle}deg) scale(0, 1)`, offset: 0, easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)' },
      { transform: `rotate(${angle}deg) scale(1, 1)`, offset: 0.3, easing: 'steps(1, end)' },
      { transform: `rotate(${angle}deg) scale(1, 1)`, offset: 0.56, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' },
      { transform: `rotate(${angle}deg) scale(1, 0)`, offset: 1 },
    ]));
    slash(hero.querySelector('.hero__slash--a'), CUT1, -17);
    slash(hero.querySelector('.hero__slash--b'), CUT2, 11);

    // the single flash: one accent frame on impact
    run(hero.querySelector('.hero__flash'), [...hold({ opacity: 0 }, IMPACT), { opacity: 0.92, offset: IMPACT }, { opacity: 0.92, offset: IMPACT + ms(55), easing: 'steps(1, end)' }, { opacity: 0, offset: IMPACT + ms(56) }, { opacity: 0, offset: 1 }]);
    run(hero.querySelector('.hero__burst'), [...hold({ opacity: 0, transform: 'scale(.7)' }, IMPACT), { opacity: 0.9, transform: 'scale(.8)', offset: IMPACT + ms(60), easing: 'cubic-bezier(.2,.8,.3,1)' }, { opacity: 0, transform: 'scale(1.35)', offset: ms(IMPACT_MS + 520) }, { opacity: 0, transform: 'scale(1.35)', offset: 1 }]);

    // title: the slabs punch on impact, then the letters slam home one by one
    hero.querySelectorAll('.et-title__word').forEach((w, i) => {
      run(w, [...hold({ transform: 'none' }, IMPACT), { transform: 'scale(1.14)', offset: IMPACT, easing: 'cubic-bezier(.3,1.6,.5,1)' }, { transform: 'scale(.985)', offset: IMPACT + ms(150 + i * 40) }, { transform: 'none', offset: ms(IMPACT_MS + 520) }, { transform: 'none', offset: 1 }]);
      try {
        anims.push(w.animate([...hold({ transform: 'translate(.045em,.045em)' }, IMPACT), { transform: 'translate(.34em,.22em) scale(1.12)', offset: IMPACT, easing: 'cubic-bezier(.1,.9,.2,1)' }, { transform: 'translate(.045em,.045em)', offset: ms(IMPACT_MS + 560) }, { transform: 'translate(.045em,.045em)', offset: 1 }], { ...opt, pseudoElement: '::after' }));
      } catch { /* pseudo-element animation unsupported: the echo simply stays put */ }
    });
    hero.querySelectorAll('.hero__ch').forEach((ch, i) => {
      run(ch, seq(L, IMPACT_MS + 40 + i * 42, 210, { transform: 'none' }, SLAM));
    });

    // foreground plates (cables, railing) are held back for the inserts and cut in on impact
    run(hero.querySelector('.hero__fg'), [...hold({ opacity: 0 }, IMPACT), { opacity: 1, offset: IMPACT }, { opacity: 1, offset: 1 }]);
    // impact shake on the camera rig: two hard frames, then still
    const base = 'rotate(var(--cant)) scale(1.2)';
    hero.querySelectorAll('.hero__rig').forEach((rig) => run(rig, [
      { transform: base, offset: 0 }, { transform: base, offset: IMPACT, easing: 'steps(1, end)' },
      { transform: `${base} translate(14px, -9px)`, offset: IMPACT + ms(40), easing: 'steps(1, end)' },
      { transform: `${base} translate(-8px, 6px)`, offset: IMPACT + ms(80), easing: 'steps(1, end)' },
      { transform: base, offset: IMPACT + ms(120) }, { transform: base, offset: 1 },
    ]));

    // final beat: the avatar speaks and the thread arrives, wire first, then each bubble
    threadBeat(hero, anims, IMPACT_MS + 190, L);

    // hold on frame 0 until the first frame has actually been presented, so a slow first paint
    // (large first raster on a weak phone) never eats the first insert.
    // The clock starts when the first contentful paint is reported (that frame shows insert 1, frame 0),
    // with a double-rAF fallback and a safety timeout, so it can never hang on frame 0.
    anims.forEach((a) => a.pause());
    let done = false, started = false, po: PerformanceObserver | null = null, raf = 0;
    const start = () => {
      if (started || done) return;
      started = true;
      po?.disconnect();
      anims.forEach((a) => { if (a.playState === 'paused') a.play(); });
    };
    try {
      po = new PerformanceObserver((list) => { if (list.getEntriesByName('first-contentful-paint').length) start(); });
      po.observe({ type: 'paint', buffered: true });
    } catch {
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(start); });
    }
    const safety = window.setTimeout(start, 1200);

    const end = () => { if (done) return; done = true; cancelAnimationFrame(raf); window.clearTimeout(safety); po?.disconnect(); finish(); };
    Promise.all(anims.map((a) => a.finished)).then(end, () => { /* cancelled */ });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    const onScroll = () => { if (window.scrollY > 4) end(); };
    window.addEventListener('pointerdown', end, { passive: true });
    window.addEventListener('wheel', end, { passive: true });
    window.addEventListener('touchmove', end, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      // (StrictMode dev re-run) drop this run's animations so a re-run starts clean
      if (!done) { cancelAnimationFrame(raf); window.clearTimeout(safety); po?.disconnect(); anims.forEach((a) => a.cancel()); anims.length = 0; }
      window.removeEventListener('pointerdown', end);
      window.removeEventListener('wheel', end);
      window.removeEventListener('touchmove', end);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { playing, skip: finish };
}
