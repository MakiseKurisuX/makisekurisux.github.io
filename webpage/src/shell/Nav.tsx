import React from 'react';
import { NAV } from '../content';
import { useActiveSection } from '../foundation/hooks/useActiveSection';
import { useTheme } from '../foundation/hooks/useTheme';
import { Icon } from '../foundation/components/Icon/Icon';
import './Nav.css';

const IDS = NAV.map((n) => n.id);

/** Sticky nav: four section links (active state from scroll position) and the lighting toggle. */
export function Nav() {
  const active = useActiveSection(IDS);
  const { theme, toggle } = useTheme();
  return (
    <header className="et-nav">
      <nav className="et-nav__bar" aria-label="Primary">
        <ul className="et-nav__list">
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
          onClick={toggle}
          aria-label="Light mode"
          aria-pressed={theme === 'morning'}
        >
          <Icon name={theme === 'morning' ? 'sun' : 'moon'} size={18} />
        </button>
      </nav>
    </header>
  );
}
