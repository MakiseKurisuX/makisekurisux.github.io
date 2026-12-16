import React, { ReactNode } from 'react';

type Props = { href: string; children: ReactNode; external?: boolean; className?: string };

/** Inline text link: bold, accent underline that thickens on hover. External links open a new tab with rel=noopener. */
export function InkLink({ href, children, external, className }: Props) {
  return (
    <a className={'et-textlink' + (className ? ' ' + className : '')} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}>
      {children}
    </a>
  );
}
