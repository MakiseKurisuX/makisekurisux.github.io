import { RefObject, useEffect } from 'react';

/* A small camera drift that follows the pointer: near planes slide more than far ones.
   Desktop with a fine pointer and full motion only; one rAF at most per frame, and only while the pointer
   is moving and the hero is on screen. It writes `transform` on the existing parallax layers, which the
   scroll parallax leaves alone (that one animates the separate `translate` property), so the two add up. */

const AMP_X = 26, AMP_Y = 14; // px at the nearest plane

export function usePointerDepth(heroRef: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const hero = heroRef.current;
    if (!enabled || !hero || typeof matchMedia !== 'function') return;
    if (!matchMedia('(pointer: fine) and (hover: hover)').matches) return;
    if (document.documentElement.getAttribute('data-motion') !== 'full') return;

    const layers = Array.from(hero.querySelectorAll<HTMLElement>('.hero__scene .et-layer, .hero__fg .et-layer')).map((el) => {
      const d = parseFloat(el.style.getPropertyValue('--depth')) || 0;
      return { el, k: 1 - d }; // far (d≈1) barely moves; foreground (d<0) moves most
    });
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, visible = true;
    const tick = () => {
      raf = 0;
      cx += (tx - cx) * 0.09;
      cy += (ty - cy) * 0.09;
      const settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
      if (settled) { cx = tx; cy = ty; }
      for (const { el, k } of layers) {
        el.style.transform = cx === 0 && cy === 0 ? '' : `translate3d(${(-cx * k * AMP_X).toFixed(2)}px, ${(-cy * k * AMP_Y).toFixed(2)}px, 0)`;
      }
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); })
      : null;
    io?.observe(hero);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      io?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      layers.forEach(({ el }) => { el.style.transform = ''; });
    };
  }, [heroRef, enabled]);
}
