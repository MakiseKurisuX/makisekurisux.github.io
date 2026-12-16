import React, { useRef } from 'react';
import { BIO, REACH_LABEL, RESUME, EMAIL, SKIP_LABEL, PERSON_NAME } from '../../content';
import { Button, SocialLinks, Icon, InkLink } from '../../foundation/components';
import { SceneArt, SceneLayer, Rain, bake } from '../../foundation/art';
import { useOffscreenPause } from '../../foundation/hooks';
import { skyPlate, blockPlate, viaductBackPlate, viaductFrontPlate, lampPlate, forePlate, burstPlate, LIFE } from './heroScene';
import { HeroLife } from './HeroLife';
import { HeroThread } from './HeroThread';
import { useOpening } from './useOpening';
import { usePointerDepth } from './usePointerDepth';
import './Hero.css';

/** The name as an h1 title card whose letters can slam home one by one (same classes and slabs as TitleCard).
 *  Per-letter boxes would be read letter by letter, so the heading's text is the name itself (visually hidden)
 *  and the drawn letters are hidden from assistive tech. */
function HeroTitle() {
  let n = 0;
  return (
    <h1 id="hero-title" className="et-title et-title--hero et-title--ghost hero__title">
      <span className="hero__sr">{PERSON_NAME}</span>
      {PERSON_NAME.split(' ').map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 ? ' ' : null}
          <span className={`et-title__word et-title__word--${i + 1}`} data-text={w} aria-hidden="true">
            {Array.from(w).map((c, k) => <span key={k} className="hero__ch" style={{ ['--i' as string]: n++ }}>{c}</span>)}
          </span>
        </React.Fragment>
      ))}
    </h1>
  );
}

/** #introduction: the street under the rail viaduct, night rain (or the morning after). The quality benchmark. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { playing, skip } = useOpening(ref);
  useOffscreenPause(ref);
  usePointerDepth(ref, !playing);
  return (
    <section ref={ref} id="introduction" className="hero et-parallax-root et-parallax-root--top" aria-labelledby="hero-title" data-shot="street">
      {/* first in the hero's tab order while the opening plays */}
      {playing ? (
        <button type="button" className="hero__skip" onClick={skip}>{SKIP_LABEL}</button>
      ) : null}
      <div className="hero__scene" aria-hidden="true">
        <div className="hero__rig">
          <SceneLayer depth={0.95}><div className="hero__cam"><SceneArt build={skyPlate} /><HeroLife pieces={LIFE.sky} /></div></SceneLayer>
          <SceneLayer depth={0.7}><div className="hero__cam"><SceneArt build={blockPlate} /><HeroLife pieces={LIFE.block} /></div></SceneLayer>
          <SceneLayer depth={0.5}>
            <div className="hero__cam">
              <SceneArt build={viaductBackPlate} />
              <HeroLife pieces={LIFE.street} eager={['sigstop']} />
              <SceneArt build={viaductFrontPlate} />
              <HeroLife pieces={LIFE.signal} />
            </div>
          </SceneLayer>
          <SceneLayer depth={0.38}><div className="hero__cam"><HeroLife pieces={LIFE.lampBack} eager={['lampglow']} /><SceneArt build={lampPlate} /></div></SceneLayer>
          <SceneLayer depth={0.3}><div className="hero__cam"><Rain density="far" /></div></SceneLayer>
        </div>
        <div className="hero__slash hero__slash--a" />
        <div className="hero__slash hero__slash--b" />
        <div className="hero__flash" />
        <svg className="hero__burst" viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice" focusable="false" dangerouslySetInnerHTML={{ __html: `<path d="${bake(burstPlate)}"/>` }} />
      </div>
      <div className="hero__fg" aria-hidden="true">
        <div className="hero__rig">
          <SceneLayer depth={-0.15}><div className="hero__cam"><SceneArt build={forePlate} /></div></SceneLayer>
          <SceneLayer depth={-0.25}><div className="hero__cam"><Rain density="near" /></div></SceneLayer>
        </div>
      </div>

      <div className="hero__content">
        <HeroTitle />
        <HeroThread />
        <div className="hero__card">
          <p className="hero__bio">{BIO}</p>
          <p className="hero__reach">{REACH_LABEL}<span className="hero__mail"><InkLink href={`mailto:${EMAIL}`}>{EMAIL}</InkLink></span></p>
          <div className="hero__actions">
            <span className="hero__cta"><Button href={RESUME.href} download={RESUME.download} icon="download">{RESUME.label}</Button></span>
            <SocialLinks variant="text" className="hero__social" />
          </div>
        </div>
        <a className="hero__down" href="#work" aria-label="Experience">
          <Icon name="arrowDown" size={22} />
        </a>
      </div>
    </section>
  );
}
