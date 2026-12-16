import React, { CSSProperties, memo, ReactNode, useRef } from 'react';
import { useOffscreenPause } from '../hooks/useInView';
import './scene.css';

const cache = new Map<() => string, string>();
/** Build a drawing once per page load (module-level cache; survives re-mounts and StrictMode). */
export function bake(build: () => string): string {
  let s = cache.get(build);
  if (s === undefined) { s = build(); cache.set(build, s); }
  return s;
}

type ArtProps = {
  /** A stable, module-level function returning SVG markup (usually Painter.toString()). */
  build: () => string;
  viewBox?: string;
  /** default 'xMidYMid slice' (cover). Use 'xMidYMax slice' etc. to anchor a piece. */
  preserve?: string;
  className?: string;
  style?: CSSProperties;
};

/** A painted SVG plate. Decorative: always aria-hidden. */
export const SceneArt = memo(function SceneArt({ build, viewBox = '0 0 1600 1000', preserve = 'xMidYMid slice', className, style }: ArtProps) {
  return (
    <svg
      className={'et-art' + (className ? ' ' + className : '')}
      viewBox={viewBox}
      preserveAspectRatio={preserve}
      aria-hidden="true"
      focusable="false"
      style={style}
      dangerouslySetInnerHTML={{ __html: bake(build) }}
    />
  );
});

type LayerProps = {
  /** 1 = far (sky, lags most on scroll) … 0 = content plane … negative = foreground passing faster. */
  depth: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};
/** One parallax plane inside a SectionFrame backdrop (or the hero scene). */
export function SceneLayer({ depth, children, className, style }: LayerProps) {
  return (
    <div className={'et-layer' + (className ? ' ' + className : '')} style={{ ['--depth' as string]: depth, ...style }}>
      {children}
    </div>
  );
}

/** Falling rain sheet. Paused automatically while offscreen, static under reduced motion. */
export function Rain({ density = 'far' }: { density?: 'far' | 'near' }) {
  const ref = useRef<HTMLDivElement>(null);
  useOffscreenPause(ref);
  return <div ref={ref} className={`et-rain et-rain--${density}`} aria-hidden="true" />;
}

