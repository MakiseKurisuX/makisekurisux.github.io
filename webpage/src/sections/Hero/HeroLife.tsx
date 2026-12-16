import React, { CSSProperties, memo, useEffect, useState } from 'react';
import { bake } from '../../foundation/art';
import { Piece } from './heroScene';

/**
 * Live pieces over a plate. The box mirrors the plate's svg (same stage shift, 'xMidYMid slice' over the
 * 1600 x 1000 set) using container units, so each piece is a small svg placed in set coordinates and every
 * loop on it is a compositor-only transform/opacity animation (no repaint of the big plates).
 */
export const HeroLife = memo(function HeroLife({ pieces, eager = [] }: { pieces: Piece[]; eager?: string[] }) {
  // Only pieces that are part of the still frame (light pools) render with the page; the rest mount right
  // after the first paint, so building them never delays the first contentful paint.
  const [all, setAll] = useState(false);
  useEffect(() => {
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => setAll(true)); });
    return () => cancelAnimationFrame(id);
  }, []);
  const shown = all ? pieces : pieces.filter((p) => eager.includes(p.key));
  if (!shown.length) return null;
  return (
    <div className="hero__life" aria-hidden="true">
      {shown.map((p) => {
        const [x, y, w, h] = p.box;
        const style = { '--x': x, '--y': y, '--w': w, '--h': h, ...(p.style || {}) } as CSSProperties;
        return (
          <svg
            key={p.key}
            className={p.cls}
            viewBox={`${x} ${y} ${w} ${h}`}
            preserveAspectRatio="none"
            focusable="false"
            style={style}
            dangerouslySetInnerHTML={{ __html: bake(p.build) }}
          />
        );
      })}
    </div>
  );
});
