import React, { useRef } from 'react';
import { HERO_LINES, BIO, REACH_LABEL, RESUME, AVATAR, EMAIL, SKIP_LABEL } from '../../content';
import { TitleCard, Button, ImageFrame, SocialLinks, Icon, InkLink } from '../../foundation/components';
import { SceneArt, SceneLayer, Rain, bake } from '../../foundation/art';
import { skyPlate, blockPlate, viaductPlate, lampPlate, forePlate, burstPlate } from './heroScene';
import { useOpening } from './useOpening';
import './Hero.css';

/** #introduction: the street under the rail viaduct, night rain (or the morning after). The quality benchmark. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { playing, skip } = useOpening(ref);
  return (
    <section ref={ref} id="introduction" className="hero et-parallax-root et-parallax-root--top" aria-labelledby="hero-title" data-shot="street">
      {/* first in the hero's tab order while the opening plays */}
      {playing ? (
        <button type="button" className="hero__skip" onClick={skip}>{SKIP_LABEL}</button>
      ) : null}
      <div className="hero__scene" aria-hidden="true">
        <div className="hero__rig">
          <SceneLayer depth={0.95}><div className="hero__cam"><SceneArt build={skyPlate} /></div></SceneLayer>
          <SceneLayer depth={0.7}><div className="hero__cam"><SceneArt build={blockPlate} /></div></SceneLayer>
          <SceneLayer depth={0.5}><div className="hero__cam"><SceneArt build={viaductPlate} /></div></SceneLayer>
          <SceneLayer depth={0.38}><div className="hero__cam"><SceneArt build={lampPlate} /></div></SceneLayer>
          <SceneLayer depth={0.3}><div className="hero__cam"><Rain density="far" /></div></SceneLayer>
        </div>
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
        <TitleCard as="h1" id="hero-title" size="hero" ghost className="hero__title">Ervin Tan</TitleCard>
        <ImageFrame className="hero__avatar" src={AVATAR.src} alt={AVATAR.alt} width={AVATAR.width} height={AVATAR.height} ratio="4 / 5" load="idle" position="38% 30%" />
        <ul className="hero__lines">
          {HERO_LINES.map((l, i) => (
            <li key={i} className={`hero__line hero__line--${i + 1}`}><span>{l}</span></li>
          ))}
        </ul>
        <div className="hero__card">
          <p className="hero__bio">{BIO}</p>
          <p className="hero__reach">{REACH_LABEL}<InkLink href={`mailto:${EMAIL}`}>{EMAIL}</InkLink></p>
          <div className="hero__actions">
            <Button href={RESUME.href} download={RESUME.download} icon="download">{RESUME.label}</Button>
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
