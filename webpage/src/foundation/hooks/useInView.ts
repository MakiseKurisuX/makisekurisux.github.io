import { RefObject, useEffect, useState } from 'react';

/** true while the element intersects the viewport (plus rootMargin). Starts `initial` (default true:
 *  if the observer never fires, things stay visible and running rather than stuck hidden). */
export function useInView(ref: RefObject<Element | null>, opts: { rootMargin?: string; threshold?: number; initial?: boolean } = {}) {
  const { rootMargin = '0px', threshold = 0, initial = true } = opts;
  const [inView, setInView] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, threshold]);
  return inView;
}

/** Sets data-offscreen on the element while it is out of view, without re-rendering.
 *  CSS loops inside (rain, flicker) pause via `[data-offscreen] .loop { animation-play-state: paused }`.
 *  JS loops can read `el.hasAttribute('data-offscreen')`. */
export function useOffscreenPause(ref: RefObject<Element | null>, rootMargin = '120px') {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.removeAttribute('data-offscreen');
      else el.setAttribute('data-offscreen', '');
    }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
}
