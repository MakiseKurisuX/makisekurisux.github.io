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
/* a second, sparser fan in paper that opens the other way */
const burstPaper = () => burst(22, 260, 1500, 31);
/* the impact star punched through the middle of the burst */
const STAR = 'M0 -96 L16 -28 L88 -58 L34 -6 L104 26 L28 24 L40 92 L0 36 L-46 86 L-28 22 L-108 18 L-34 -10 L-80 -64 L-14 -30 Z';

/**
 * Scene cut between two shots: a canted slab slammed across the seam, so one painting butts straight into
 * the next with no empty band. It takes no layout space; sections keep text clear of it with --cut-clear
 * (top) and --cut-clear-end (bottom). The ink base always covers the seam; only the graphic bars on it move,
 * linked to scroll where CSS scroll timelines exist. Decorative (aria-hidden), no observers, no JS timing.
 *
 * Each type has its own character: slash = a blade and knife nicks, with an ink whip passing in front;
 * shutter = slats, teeth and a bar dropping through; burst = the hot impact, two fans and a star punch.
 * The still frame (reduced motion, no scroll timelines) is every resting piece; passing layers are absent.
 */
export function SceneCut({ type, flip, className }: Props) {
  return (
    <div className={['et-cut', `et-cut--${type}`, flip && 'et-cut--flip', className].filter(Boolean).join(' ')} aria-hidden="true">
      <div className="et-cut__band">
        {type === 'slash' ? (
          <>
            <span className="et-cut__piece et-cut__slab" />
            <span className="et-cut__piece et-cut__speed" />
            <span className="et-cut__piece et-cut__sliver" />
            <span className="et-cut__piece et-cut__nick et-cut__nick--1" />
            <span className="et-cut__piece et-cut__nick et-cut__nick--2" />
            <span className="et-cut__piece et-cut__nick et-cut__nick--3" />
            <span className="et-cut__piece et-cut__pass et-cut__whip" />
          </>
        ) : null}
        {type === 'shutter' ? (
          <>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className={`et-cut__piece et-cut__slat et-cut__slat--${i % 2 ? 'down' : 'up'}`} style={{ left: `${i * 12.5 - 1}%` }} />)}
            <span className="et-cut__piece et-cut__teeth" />
            <span className="et-cut__piece et-cut__pass et-cut__drop" />
          </>
        ) : null}
        {type === 'burst' ? (
          <>
            <svg className="et-cut__piece et-cut__lines" viewBox="-800 -100 1600 200" preserveAspectRatio="none" focusable="false" dangerouslySetInnerHTML={{ __html: `<path d="${bake(burstPaths)}"/>` }} />
            <svg className="et-cut__piece et-cut__fan" viewBox="-800 -100 1600 200" preserveAspectRatio="none" focusable="false" dangerouslySetInnerHTML={{ __html: `<path d="${bake(burstPaper)}"/>` }} />
            <span className="et-cut__piece et-cut__wedge" />
            <svg className="et-cut__piece et-cut__pass et-cut__star" viewBox="-120 -110 240 220" focusable="false"><path d={STAR} /></svg>
          </>
        ) : null}
      </div>
    </div>
  );
}
