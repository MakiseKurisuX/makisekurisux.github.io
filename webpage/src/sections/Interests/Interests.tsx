import React, { useState } from 'react';
import { INTERESTS_HEADING, VGC_IMAGE, VGC_HEADING, VGC_PARAGRAPHS, ARTICLES_HEADING, ARTICLES_INTRO, ARTICLES } from '../../content';
import { SectionFrame, TitleCard, Icon, SceneLayer, SceneArt } from '../../foundation';
import { farPlate, streetPlate, bridgePlate, stairPlate } from './interestsScene';
import './Interests.css';

/** The championship logo (existing site content, hot-linked): a paper plate so a transparent logo reads in
 *  both lighting states; space is reserved before load; on failure a hatched plate keeps the same name. */
function LogoPlate() {
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  return (
    <figure className={`sec-interests__logo is-${state}`}>
      <span className="sec-interests__logo-paper">
        {state === 'failed' ? (
          <span className="sec-interests__logo-fallback" role="img" aria-label={VGC_IMAGE.alt} />
        ) : (
          <img
            src={VGC_IMAGE.src}
            alt={VGC_IMAGE.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setState('loaded')}
            onError={() => setState('failed')}
          />
        )}
      </span>
    </figure>
  );
}

/** #interests: on the pedestrian overhead bridge at night. The story on an opaque slab, the articles as strips. */
export function Interests() {
  return (
    <SectionFrame
      id="interests"
      shot="overpass"
      className="sec-interests"
      labelledBy="interests-title"
      backdrop={
        <>
          <SceneLayer depth={0.85}><SceneArt className="sec-interests__art" build={farPlate} /></SceneLayer>
          <SceneLayer depth={0.55}><SceneArt className="sec-interests__art" build={streetPlate} /></SceneLayer>
          <SceneLayer depth={0.2}><SceneArt className="sec-interests__art" build={bridgePlate} /></SceneLayer>
          <SceneLayer depth={-0.12}><SceneArt className="sec-interests__art" build={stairPlate} /></SceneLayer>
        </>
      }
    >
      <TitleCard id="interests-title" className="sec-interests__title">{INTERESTS_HEADING}</TitleCard>

      <div className="sec-interests__grid">
        <div className="sec-interests__story">
          <div className="sec-interests__head">
            <TitleCard as="h3" size="m" className="sec-interests__vgc">{VGC_HEADING}</TitleCard>
            <LogoPlate />
          </div>
          <div className="sec-interests__slab">
            {VGC_PARAGRAPHS.map((t, i) => <p key={i}>{t}</p>)}
          </div>
        </div>

        <div className="sec-interests__articles">
          <TitleCard as="h3" size="s" counter className="sec-interests__articles-title">{ARTICLES_HEADING}</TitleCard>
          <p className="sec-interests__intro"><span>{ARTICLES_INTRO}</span></p>
          <ul className="sec-interests__links">
            {ARTICLES.map((a) => (
              <li key={a.href}>
                <a className="sec-interests__strip" href={a.href} target="_blank" rel="noopener noreferrer">
                  <span className="sec-interests__strip-face">
                    <span className="sec-interests__strip-label">{a.label}</span>
                    <Icon name="external" size={22} className="sec-interests__strip-icon" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionFrame>
  );
}
