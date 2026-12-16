import React, { CSSProperties, useEffect, useState } from 'react';
import './ImageFrame.css';

type Props = {
  src: string;
  alt: string;
  /** intrinsic size, for the browser's aspect hint */
  width?: number;
  height?: number;
  /** frame aspect ratio (space is reserved before load), e.g. "4 / 5" */
  ratio?: string;
  /** eager: normal; lazy: native lazy-loading; idle: src is set only after window load + idle,
   *  so a large third-party image never competes with LCP */
  load?: 'eager' | 'lazy' | 'idle';
  /** object-position of the crop */
  position?: string;
  fit?: 'cover' | 'contain';
  /** canted parallelogram frame (default) or square-cut */
  shape?: 'cant' | 'square';
  className?: string;
  style?: CSSProperties;
};

/** Run cb once the page has loaded AND painted its first content AND the main thread is idle,
 *  so deferred images never compete with (or get attributed to) the largest contentful paint. */
export function whenIdle(cb: () => void) {
  let painted = false, loaded = document.readyState === 'complete', fired = false;
  const go = () => {
    if (fired || !painted || !loaded) return;
    fired = true;
    const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    window.setTimeout(() => (ric ? ric(cb, { timeout: 2000 }) : cb()), 300);
  };
  try {
    const po = new PerformanceObserver((l) => { if (l.getEntriesByName('first-contentful-paint').length) { painted = true; po.disconnect(); go(); } });
    po.observe({ type: 'paint', buffered: true });
  } catch { painted = true; }
  window.setTimeout(() => { painted = true; go(); }, 3000); // never wait forever
  if (!loaded) window.addEventListener('load', () => { loaded = true; go(); }, { once: true });
  go();
}

/**
 * Inked image panel: thick ink frame, hard accent shadow, reserved space, graceful failure.
 * If the image fails, an ink-hatched plate with the same accessible name replaces it.
 */
export function ImageFrame({ src, alt, width, height, ratio = '4 / 5', load = 'lazy', position = '50% 50%', fit = 'cover', shape = 'cant', className, style }: Props) {
  const [ready, setReady] = useState(load !== 'idle');
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  useEffect(() => {
    if (load === 'idle') whenIdle(() => setReady(true));
  }, [load]);
  const cls = ['et-img', `et-img--${shape}`, `is-${state}`, className].filter(Boolean).join(' ');
  return (
    <figure className={cls} style={{ aspectRatio: ratio, ...style }}>
      <span className="et-img__frame">
        {state === 'failed' ? (
          <span className="et-img__fallback" role="img" aria-label={alt} />
        ) : (
          <img
            src={ready ? src : undefined}
            alt={alt}
            width={width}
            height={height}
            loading={load === 'lazy' ? 'lazy' : undefined}
            decoding="async"
            referrerPolicy="no-referrer"
            style={{ objectPosition: position, objectFit: fit }}
            onLoad={() => setState('loaded')}
            onError={() => setState('failed')}
          />
        )}
      </span>
    </figure>
  );
}
