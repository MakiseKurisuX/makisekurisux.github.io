import React, { ElementType } from 'react';
import './TitleCard.css';

type Props = {
  /** Heading text. Must be verbatim content (CSS uppercases it). Each word gets its own ink slab. */
  children: string;
  as?: ElementType;
  id?: string;
  /** hero = the one hero title; l = section titles; m = sub-sections; s = small cards */
  size?: 'hero' | 'l' | 'm' | 's';
  /** accent echo of the letters, offset behind them (impact frames) */
  ghost?: boolean;
  /** stack words on separate lines instead of flowing */
  stack?: boolean;
  /** opposing cant for a counter-beat */
  counter?: boolean;
  className?: string;
};

/**
 * Title-card heading: Anton, uppercase, canted, each word set on its own ink slab with a hard accent shadow.
 * The text is a real heading (one accessible name with normal spaces); slabs and ghosts are CSS only.
 */
export function TitleCard({ children, as: Tag = 'h2', id, size = 'l', ghost = false, stack = false, counter = false, className }: Props) {
  const words = children.split(' ');
  const cls = ['et-title', `et-title--${size}`, ghost && 'et-title--ghost', stack && 'et-title--stack', counter && 'et-title--counter', className].filter(Boolean).join(' ');
  return (
    <Tag id={id} className={cls}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 ? ' ' : null}
          <span className={`et-title__word et-title__word--${i + 1}${/[\u00c0-\u017f]/.test(w) ? ' et-title__word--accented' : ''}`} data-text={w}>{w}</span>
        </React.Fragment>
      ))}
    </Tag>
  );
}
