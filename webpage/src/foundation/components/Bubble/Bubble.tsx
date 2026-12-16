import React, { CSSProperties, ElementType, ReactNode, useEffect, useRef } from 'react';
import './Bubble.css';

type BubbleProps = {
  children: ReactNode;
  as?: ElementType;
  /** paper: them · ink: you · hot: the beat that matters */
  tone?: 'paper' | 'ink' | 'hot';
  /** which side the jagged tail points to */
  tail?: 'left' | 'right' | 'none';
  /** ms to wait after the bubble enters the screen before it pops (stagger a thread with this) */
  delay?: number;
  className?: string;
  style?: CSSProperties;
};

/** Marks the element the first time it enters the screen; CSS plays its one-shot pop from that. */
export function usePopOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.setAttribute('data-pop', '');
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* the lightning tail, drawn pointing left; CSS mirrors it for the right */
const Tail = () => (
  <svg className="et-bubble__tail" viewBox="0 0 44 34" aria-hidden="true" focusable="false">
    <path className="et-bubble__tail-line" d="M44 2 L20 9 L25 15 L0 31 L33 24 L28 18 L44 20 Z" />
    <path className="et-bubble__tail-fill" d="M44 6 L27 10.5 L32 16 L14 26 L29 22 L24 15.5 L44 16 Z" />
  </svg>
);

/**
 * Chat bubble: an uneven, hand-cut double outline with a lightning tail. Its text must be existing site content.
 * The text is always in the page and visible; the pop only moves it.
 */
export function Bubble({ children, as: Tag = 'div', tone = 'paper', tail = 'left', delay = 0, className, style }: BubbleProps) {
  const ref = usePopOnce<HTMLElement>();
  const cls = ['et-bubble', `et-bubble--${tone}`, `et-bubble--tail-${tail}`, className].filter(Boolean).join(' ');
  return (
    <Tag ref={ref} className={cls} style={{ ...style, '--pop-delay': `${delay}ms` } as CSSProperties}>
      {tail !== 'none' ? <Tail /> : null}
      <span className="et-bubble__text">{children}</span>
    </Tag>
  );
}

/** Wordless reaction bubble, decorative only: typing dots, or a single mark. */
export function BubbleMark({ kind = 'dots', tone = 'paper', tail = 'left', delay = 0, className, style }: Omit<BubbleProps, 'children' | 'as'> & { kind?: 'dots' | '!' | '?' | '♪' }) {
  const ref = usePopOnce<HTMLSpanElement>();
  const cls = ['et-bubble', 'et-bubble--mark', `et-bubble--${tone}`, `et-bubble--tail-${tail}`, className].filter(Boolean).join(' ');
  return (
    <span ref={ref} className={cls} aria-hidden="true" style={{ ...style, '--pop-delay': `${delay}ms` } as CSSProperties}>
      {tail !== 'none' ? <Tail /> : null}
      {kind === 'dots' ? <span className="et-bubble__dots"><i /><i /><i /></span> : <span className="et-bubble__glyph" data-mark={kind} />}
    </span>
  );
}
