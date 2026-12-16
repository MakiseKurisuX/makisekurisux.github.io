import React, { MouseEventHandler, ReactNode } from 'react';
import { Icon, IconName } from '../Icon/Icon';
import './Button.css';

type Props = {
  children: ReactNode;
  /** renders an <a> when href is given, otherwise a <button> */
  href?: string;
  download?: string;
  external?: boolean;
  icon?: IconName;
  variant?: 'primary' | 'secondary';
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  type?: 'button' | 'submit';
  'aria-label'?: string;
};

/** Skewed slab button with a hard shadow. Hover: anticipation (pull back) → snap forward → settle. Press: shadow collapses. */
export function Button({ children, href, download, external, icon, variant = 'primary', onClick, className, type = 'button', ...aria }: Props) {
  const cls = ['et-btn', `et-btn--${variant}`, className].filter(Boolean).join(' ');
  const face = (
    <span className="et-btn__face">
      {icon ? <Icon name={icon} size={20} /> : null}
      <span>{children}</span>
    </span>
  );
  if (href) {
    return (
      <a className={cls} href={href} download={download} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null)} {...aria}>
        {face}
      </a>
    );
  }
  return (
    <button className={cls} type={type} onClick={onClick} {...aria}>
      {face}
    </button>
  );
}
