import React, { ReactNode } from 'react';
import './Chip.css';

type Props = {
  children: ReactNode;
  /** optional leading visual (e.g. a logo <img alt="">); the chip text is the accessible label */
  lead?: ReactNode;
  tone?: 'ink' | 'paper' | 'accent';
  as?: 'li' | 'span';
  className?: string;
};

/** Small skewed label for tech names and tags. Not interactive. */
export function Chip({ children, lead, tone = 'ink', as: Tag = 'span', className }: Props) {
  return (
    <Tag className={['et-chip', `et-chip--${tone}`, className].filter(Boolean).join(' ')}>
      <span className="et-chip__face">{lead}{children}</span>
    </Tag>
  );
}
