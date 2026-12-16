import { useSyncExternalStore } from 'react';

/** 'full' or 'reduce'. Source of truth is <html data-motion>, set before first paint by public/index.html
 *  (from prefers-reduced-motion; `?motion=full|reduce` overrides it for testing). */
export type MotionPref = 'full' | 'reduce';

const root = () => document.documentElement;
const read = (): MotionPref => (root().getAttribute('data-motion') === 'reduce' ? 'reduce' : 'full');
const forced = () => /[?&]motion=(full|reduce)\b/.test(window.location.search);

let mql: MediaQueryList | null = null;
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!mql && typeof window.matchMedia === 'function') {
    mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    mql.addEventListener('change', (e) => {
      if (forced()) return;
      root().setAttribute('data-motion', e.matches ? 'reduce' : 'full');
      listeners.forEach((l) => l());
    });
  }
  return () => { listeners.delete(cb); };
}

/** Current motion preference; re-renders when the OS setting changes. */
export function useMotion(): MotionPref {
  return useSyncExternalStore(subscribe, read, () => 'full');
}

/** true when motion should be reduced. */
export function useReducedMotion(): boolean {
  return useMotion() === 'reduce';
}

/** Non-hook read, for event handlers and effects. */
export const motionIsReduced = () => read() === 'reduce';
