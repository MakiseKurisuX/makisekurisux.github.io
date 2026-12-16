import { RefObject, useCallback, useLayoutEffect, useState } from 'react';
import { OPENING_SESSION_KEY } from '../../content';
import { POI } from './heroScene';
import { Pt } from '../../foundation/art/ink';

/* The opening: three hard-cut inserts (signal, block, lamp) and a smash cut to the wide title frame.
   - starts only if <html data-opening="play"> was set before first paint (first visit this session,
     motion allowed, no #hash deep link), so the settled frame never flashes first;
   - transforms/opacity only, on decorative layers; text and controls are readable and clickable throughout;
   - exactly one full-frame flash (one accent frame, ~57 ms); the three cuts stay within the same dark key;
   - skippable by the Skip button, any click/tap, wheel, touch-drag, scrolling, or Escape. */

export const OPENING_MS = 1900;
const IMPACT = 0.605; // 1150 ms
const SHOTS: { p: Pt; s: number; a: number; b: number; ax: number; ay: number }[] = [
  { p: POI.signal, s: 3.3, a: 0, b: 0.2, ax: 0.64, ay: 0.5 },
  { p: POI.block, s: 2.2, a: 0.2, b: 0.4, ax: 0.62, ay: 0.46 },
  { p: POI.lamp, s: 2.7, a: 0.4, b: IMPACT, ax: 0.6, ay: 0.44 },
];

export function useOpening(heroRef: RefObject<HTMLElement | null>) {
  const [playing, setPlaying] = useState(() => document.documentElement.getAttribute('data-opening') === 'play');
  const [anims] = useState<Animation[]>(() => []);

  const finish = useCallback(() => {
    anims.forEach((a) => { try { a.finish(); } catch { /* already done */ } });
    document.documentElement.removeAttribute('data-opening');
    setPlaying(false);
  }, [anims]);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero || !playing || typeof hero.animate !== 'function') { if (playing) finish(); return; }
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
      kf.push({ offset: sh.b - 0.0005, transform: T(sh.p, sh.s * 1.07, sh.ax, sh.ay), easing: 'steps(1, end)' });
    });
    kf.push({ offset: IMPACT, transform: 'translate(0px, 0px) scale(1.045)', easing: 'cubic-bezier(.1,.9,.2,1)' });
    kf.push({ offset: 1, transform: 'translate(0px, 0px) scale(1)' });
    const opt: KeyframeAnimationOptions = { duration: OPENING_MS, fill: 'both' };
    const run = (el: Element | null, frames: Keyframe[], o: KeyframeAnimationOptions = opt) => { if (el) anims.push(el.animate(frames, o)); };
    const hold = (v: Keyframe, at: number): Keyframe[] => [{ ...v, offset: 0 }, { ...v, offset: at - 0.001, easing: 'steps(1, end)' }];

    cams.forEach((c) => run(c, kf));
    // the single flash: one accent frame on impact
    run(hero.querySelector('.hero__flash'), [...hold({ opacity: 0 }, IMPACT), { opacity: 0.92, offset: IMPACT }, { opacity: 0.92, offset: IMPACT + 0.03, easing: 'steps(1, end)' }, { opacity: 0, offset: IMPACT + 0.031 }, { opacity: 0, offset: 1 }]);
    run(hero.querySelector('.hero__burst'), [...hold({ opacity: 0, transform: 'scale(.7)' }, IMPACT), { opacity: 0.9, transform: 'scale(.8)', offset: IMPACT + 0.03, easing: 'cubic-bezier(.2,.8,.3,1)' }, { opacity: 0, transform: 'scale(1.35)', offset: 0.86 }, { opacity: 0, transform: 'scale(1.35)', offset: 1 }]);
    // title: smash (scale punch, settle) and the accent echo slamming home
    hero.querySelectorAll('.et-title__word').forEach((w, i) => {
      run(w, [...hold({ transform: 'none' }, IMPACT), { transform: 'scale(1.16)', offset: IMPACT, easing: 'cubic-bezier(.3,1.6,.5,1)' }, { transform: 'scale(.985)', offset: IMPACT + 0.08 + i * 0.02 }, { transform: 'none', offset: 0.9 }, { transform: 'none', offset: 1 }]);
      try {
        anims.push(w.animate([...hold({ transform: 'translate(.045em,.045em)' }, IMPACT), { transform: 'translate(.34em,.22em) scale(1.12)', offset: IMPACT, easing: 'cubic-bezier(.1,.9,.2,1)' }, { transform: 'translate(.045em,.045em)', offset: 0.92 }, { transform: 'translate(.045em,.045em)', offset: 1 }], { ...opt, pseudoElement: '::after' }));
      } catch { /* pseudo-element animation unsupported: the echo simply stays put */ }
    });
    // foreground plates (cables, railing) are held back for the inserts and cut in on impact
    run(hero.querySelector('.hero__fg'), [...hold({ opacity: 0 }, IMPACT), { opacity: 1, offset: IMPACT }, { opacity: 1, offset: 1 }]);
    // impact shake on the camera rig: two hard frames, then still
    const base = 'rotate(var(--cant)) scale(1.2)';
    hero.querySelectorAll('.hero__rig').forEach((rig) => run(rig, [
      { transform: base, offset: 0 }, { transform: base, offset: IMPACT, easing: 'steps(1, end)' },
      { transform: `${base} translate(14px, -9px)`, offset: IMPACT + 0.02, easing: 'steps(1, end)' },
      { transform: `${base} translate(-8px, 6px)`, offset: IMPACT + 0.04, easing: 'steps(1, end)' },
      { transform: base, offset: IMPACT + 0.06 }, { transform: base, offset: 1 },
    ]));

    // hold on frame 0 until the first frame has actually been presented, so a slow first paint
    // (large first raster on a weak phone) never eats the first insert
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
