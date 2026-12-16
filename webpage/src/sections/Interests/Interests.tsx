import React, { useState } from 'react';
import { INTERESTS_HEADING, VGC_IMAGE, VGC_HEADING, VGC_PARAGRAPHS, ARTICLES_HEADING, ARTICLES_INTRO, ARTICLES } from '../../content';
import { SectionFrame, TitleCard, Icon, SceneLayer, SceneArt, Bubble, BubbleMark, usePopOnce } from '../../foundation';
import { farPlate, streetPlate, bridgePlate, stairPlate } from './interestsScene';
import { NowPlaying } from './NowPlaying';
import { Stats } from './Stats';
import './Interests.css';
import './Extras.css';

/** The championship logo (existing site content, hot-linked) on a paper plate so a transparent logo reads in
 *  both lighting states; space is reserved before load; on failure a hatched plate keeps the same name.
 *  Its entrance: on first sight the plate is thrown in spinning and slams onto a burst of rays (uniform
 *  scale and rotation only, so the logo is never distorted or recoloured). */
function LogoPlate() {
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const ref = usePopOnce<HTMLElement>();
  return (
    <figure ref={ref} className={`sec-interests__logo is-${state}`}>
      <span className="sec-interests__burst" aria-hidden="true" />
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
      <BubbleMark kind="!" tone="hot" tail="left" delay={520} className="sec-interests__bang" />
    </figure>
  );
}

/** #interests: on the pedestrian overhead bridge at night. The VGC story is told as a chat thread in
 *  bubbles; the two articles answer it as reply bubbles you can click. */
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
          <div className="sec-interests__thread">
            <Bubble as="p" tone="paper" tail="left" className="sec-interests__say sec-interests__say--1">{VGC_PARAGRAPHS[0]}</Bubble>
            <Bubble as="p" tone="paper" tail="none" delay={180} className="sec-interests__say sec-interests__say--2">{VGC_PARAGRAPHS[1]}</Bubble>
          </div>
        </div>

        <div className="sec-interests__articles">
          <TitleCard as="h3" size="s" counter className="sec-interests__articles-title">{ARTICLES_HEADING}</TitleCard>
          <Bubble as="p" tone="hot" tail="left" className="sec-interests__say sec-interests__say--intro">{ARTICLES_INTRO}</Bubble>
          <ul className="sec-interests__links">
            {ARTICLES.map((a, i) => (
              <li key={a.href} className="sec-interests__reply-item">
                <a className="sec-interests__reply" href={a.href} target="_blank" rel="noopener noreferrer">
                  <Bubble as="span" tone="ink" tail="right" delay={160 + i * 160} className="sec-interests__reply-bubble">
                    <span className="sec-interests__reply-label">{a.label}</span>
                    <Icon name="external" size={22} className="sec-interests__reply-icon" />
                  </Bubble>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sec-interests__extras">
        <NowPlaying />
        <Stats />
      </div>
    </SectionFrame>
  );
}
