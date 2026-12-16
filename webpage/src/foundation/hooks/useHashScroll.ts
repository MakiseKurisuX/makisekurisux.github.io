import { useLayoutEffect } from 'react';

/** Deep links (/#work etc.): the app renders after the browser's own hash jump, so jump again once mounted.
 *  scroll-padding-top on <html> keeps the target clear of the sticky nav. */
export function useHashScroll() {
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }, []);
}
