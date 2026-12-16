import React, { ElementType, ReactNode } from 'react';
import './Slab.css';

type Props = {
  as?: ElementType;
  children: ReactNode;
  /** fill: surface (ink at night, paper in the morning), ink (always dark), accent, surface-2 */
  tone?: 'surface' | 'ink' | 'accent' | 'surface-2';
  /** silhouette: chamfer (two cut corners), notch (ticket stub), slant (canted edges), none */
  cut?: 'chamfer' | 'notch' | 'slant' | 'none';
  /** hard offset shadow that follows the silhouette */
  shadow?: 'accent' | 'ink' | 'none';
  /** coloured keyline down the left edge */
  keyline?: 'accent' | 'rim' | 'none';
  className?: string;
  id?: string;
  [key: `aria-${string}`]: string | undefined;
};

/** Panel for body content. Text on a Slab always meets AA because the slab is opaque. */
export function Slab({ as: Tag = 'div', children, tone = 'surface', cut = 'chamfer', shadow = 'accent', keyline = 'none', className, ...rest }: Props) {
  const cls = ['et-slab', `et-slab--${tone}`, `et-slab--cut-${cut}`, `et-slab--shadow-${shadow}`, keyline !== 'none' && `et-slab--key-${keyline}`, className].filter(Boolean).join(' ');
  return (
    <Tag className={cls} {...rest}>
      {children}
    </Tag>
  );
}
