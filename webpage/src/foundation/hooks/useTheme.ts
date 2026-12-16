import { useCallback, useSyncExternalStore } from 'react';
import { motionIsReduced } from './useMotion';

/** Lighting state. 'night' is the default; 'morning' is the same scene after the rain. */
export type Theme = 'night' | 'morning';
export const THEME_STORAGE_KEY = 'et-theme';

const root = () => document.documentElement;
const read = (): Theme => (root().getAttribute('data-theme') === 'morning' ? 'morning' : 'night');
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

type VTDocument = Document & { startViewTransition?: (cb: () => void) => unknown };

/** Apply a lighting state: attribute swap (the whole site relights through CSS variables), persisted.
 *  With motion on and View Transitions available, the swap plays as a diagonal slab wipe (see shell/Nav.css). */
export function applyTheme(next: Theme) {
  const swap = () => {
    root().setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* private mode: not persisted */ }
    listeners.forEach((l) => l());
  };
  const d = document as VTDocument;
  if (!motionIsReduced() && typeof d.startViewTransition === 'function') d.startViewTransition(swap);
  else swap();
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => 'night' as Theme);
  const toggle = useCallback(() => applyTheme(read() === 'night' ? 'morning' : 'night'), []);
  return { theme, setTheme: applyTheme, toggle };
}
