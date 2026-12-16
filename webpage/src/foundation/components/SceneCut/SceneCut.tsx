import React from 'react';
import { bake } from '../../art/SceneArt';
import { burst } from '../../art/pieces';
import './SceneCut.css';

export type CutType = 'slash' | 'shutter' | 'burst';

type Props = {
  type: CutType;
  /** pieces enter from the opposite side */
  flip?: boolean;
  className?: string;
};

const burstPaths = () => burst(44, 120, 1500, 12);

/**
 * Scene cut between two shots: a canted slab slammed across the seam, so one painting butts straight into
 * the next with no empty band. It takes no layout space; sections keep text clear of it with --cut-clear
 * (top) and --cut-clear-end (bottom). The ink base always covers the seam; only the graphic bars on it move,
 * linked to scroll where CSS scroll timelines exist. Decorative (aria-hidden), no observers, no JS timing.
 */
export function SceneCut({ type, flip, className }: Props) {
  return (
    <div className={['et-cut', `et-cut--${type}`, flip && 'et-cut--flip', className].filter(Boolean).join(' ')} aria-hidden="true">
      <div className="et-cut__band">
        {type === 'slash' ? (
          <>
            <span className="et-cut__piece et-cut__slab" />
            <span className="et-cut__piece et-cut__sliver" />
          </>
        ) : null}
        {type === 'shutter' ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className={`et-cut__piece et-cut__slat et-cut__slat--${i % 2 ? 'down' : 'up'}`} style={{ left: `${i * 12.5 - 1}%` }} />) : null}
        {type === 'burst' ? (
          <>
            <svg className="et-cut__piece et-cut__lines" viewBox="-800 -100 1600 200" preserveAspectRatio="none" focusable="false" dangerouslySetInnerHTML={{ __html: `<path d="${bake(burstPaths)}"/>` }} />
            <span className="et-cut__piece et-cut__wedge" />
          </>
        ) : null}
      </div>
    </div>
  );
}
