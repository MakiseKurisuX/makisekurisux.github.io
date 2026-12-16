import React from 'react';
import { SOCIAL } from '../../../content';
import { Icon } from '../Icon/Icon';
import './SocialLinks.css';

type Props = {
  /** text: icon + visible label (hero). icons: icon-only, label shown as a tooltip and used as the accessible name. */
  variant?: 'text' | 'icons';
  className?: string;
  /** lets the rail hide its links from keyboard/AT while it is off-stage */
  inert?: boolean;
};

/** GitHub / LinkedIn / Email, from src/content/site.ts. */
export function SocialLinks({ variant = 'text', className, inert }: Props) {
  return (
    <ul className={['et-social', `et-social--${variant}`, className].filter(Boolean).join(' ')} inert={inert || undefined}>
      {SOCIAL.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            className="et-social__link"
            {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
            {...(variant === 'icons' ? { 'aria-label': s.label, 'data-tip': s.label } : null)}
          >
            <Icon name={s.key === 'email' ? 'mail' : s.key} size={variant === 'icons' ? 22 : 18} />
            {variant === 'text' ? <span>{s.label}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
