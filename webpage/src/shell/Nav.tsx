import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { NAV } from '../content';
import { useActiveSection } from '../foundation/hooks/useActiveSection';
import { useTheme } from '../foundation/hooks/useTheme';
import { Icon } from '../foundation/components/Icon/Icon';
import './Nav.css';

const IDS = NAV.map((n) => n.id);
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Sticky nav: four section links (active state from scroll position) and the lighting toggle.
 * A jagged menu selector sits behind the active link and jumps to the next one (decorative, aria-hidden;
 * aria-current stays the source of truth). It is placed with transforms only, so it never moves layout.
 */
export function Nav() {
  const active = useActiveSection(IDS);
  const { theme, toggle } = useTheme();
  const listRef = useRef<HTMLUListElement>(null);
  const selRef = useRef<HTMLSpanElement>(null);
  const jumps = useRef(0);
  const placed = useRef(false);

  useIsoLayoutEffect(() => {
    const list = listRef.current, sel = selRef.current;
    if (!list || !sel) return;
    const place = (jump: boolean) => {
      const link = active ? list.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
      if (!link) { sel.removeAttribute('data-on'); return; }
      const pad = window.innerWidth <= 600 ? 8 : 11;
      sel.style.setProperty('--sel-x', `${link.offsetLeft - pad}px`);
      sel.style.setProperty('--sel-w', `${(link.offsetWidth + pad * 2) / 100}`);
      sel.setAttribute('data-on', '');
      if (jump && placed.current) sel.setAttribute('data-jump', (jumps.current++ % 2) ? 'b' : 'a');
      if (!placed.current) {
        placed.current = true;
        // first placement lands without travelling; transitions start from the next frame
        requestAnimationFrame(() => sel.setAttribute('data-ready', ''));
      }
    };
    // the first placement waits for the first paint: measuring during the first commit would force a layout of the whole page
    let frame = 0;
    if (placed.current) place(true);
    else frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { place(false); observe(); }); });
    let ro: ResizeObserver | null = null;
    const observe = () => {
      if (typeof ResizeObserver === 'undefined') return;
      ro = new ResizeObserver(() => place(false));
      ro.observe(list.parentElement || list);
    };
    if (placed.current) observe();
    return () => { cancelAnimationFrame(frame); ro?.disconnect(); };
  }, [active]);

  return (
    <header className="et-nav">
      <nav className="et-nav__bar" aria-label="Primary">
        <span className="et-nav__sel" ref={selRef} aria-hidden="true" />
        <ul className="et-nav__list" ref={listRef}>
          {NAV.map((n) => (
            <li key={n.id}>
              <a className="et-nav__link" href={n.href} aria-current={active === n.id ? 'true' : undefined}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="et-nav__theme"
          onClick={(e) => { e.currentTarget.setAttribute('data-spun', ''); toggle(); }}
          aria-label="Light mode"
          aria-pressed={theme === 'morning'}
        >
          <Icon key={theme} name={theme === 'morning' ? 'sun' : 'moon'} size={18} />
        </button>
      </nav>
    </header>
  );
}
