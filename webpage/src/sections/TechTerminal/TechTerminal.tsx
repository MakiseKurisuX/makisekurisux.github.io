import React, { CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { TECH_HEADING, TECH_STACK } from '../../content';
import { SectionFrame, TitleCard, SceneLayer, SceneArt } from '../../foundation';
import { ceilingPlate, deckPlate, pillarRimLeft, pillarRimRight, hoseReel, letterboxPlate } from './scene';
import { Terminal } from './Terminal';
import './TechTerminal.css';

/** The void deck under the block: ceiling tubes, pillars, the stone table; the letterbox wall in shadow. */
const backdrop = (
  <>
    <SceneLayer depth={0.45}>
      <div className="sec-tech__ceiling"><SceneArt build={ceilingPlate} viewBox="0 0 1600 420" preserve="xMidYMin slice" /></div>
    </SceneLayer>
    <SceneLayer depth={0.22}>
      <div className="sec-tech__deck"><SceneArt build={deckPlate} viewBox="0 0 1600 520" preserve="xMidYMax slice" /></div>
      <div className="sec-tech__pillar sec-tech__pillar--a"><SceneArt build={pillarRimRight} viewBox="0 0 100 1000" preserve="none" /></div>
      <div className="sec-tech__pillar sec-tech__pillar--b">
        <SceneArt build={pillarRimLeft} viewBox="0 0 100 1000" preserve="none" />
        <div className="sec-tech__reel"><SceneArt build={hoseReel} viewBox="0 0 60 90" preserve="xMidYMid meet" /></div>
      </div>
      <div className="sec-tech__pillar sec-tech__pillar--c"><SceneArt build={pillarRimLeft} viewBox="0 0 100 1000" preserve="none" /></div>
    </SceneLayer>
  </>
);

/** Marks the boards the first time they are well on screen; CSS flicks the items in from that, like a menu
 *  list being drawn. Items are in place and readable before, during and after. */
function useBoardsEnter() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.setAttribute('data-enter', '');
        io.unobserve(e.target);
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -8% 0px' });
    root.querySelectorAll('.sec-tech__board').forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);
  return ref;
}

export function TechTerminal() {
  const boardsRef = useBoardsEnter();
  // the dead tubes catch, once, the first time someone runs a command
  const [lit, setLit] = useState(false);
  const onFirstUse = useCallback(() => setLit(true), []);
  return (
    <SectionFrame shot="voiddeck" className={'sec-tech' + (lit ? ' sec-tech--lit' : '')} labelledBy="tech-title" backdrop={backdrop}>
      <div className="sec-tech__grid">
        <TitleCard id="tech-title" className="sec-tech__title">{TECH_HEADING}</TitleCard>
        <div className="sec-tech__boards" ref={boardsRef}>
          {TECH_STACK.map((cat, i) => (
            <div key={cat.title} className={`sec-tech__board sec-tech__board--${i + 1}`}>
              <h3 className="sec-tech__label" id={`tech-cat-${i + 1}`}><span>{cat.title}</span></h3>
              <ul className="sec-tech__items" aria-labelledby={`tech-cat-${i + 1}`}>
                {cat.items.map((it, n) => <li key={it} style={{ '--n': n } as CSSProperties}><span>{it}</span></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="sec-tech__side">
          <div className="sec-tech__wall" aria-hidden="true">
            <SceneArt build={letterboxPlate} viewBox="0 0 600 380" preserve="xMidYMax meet" />
          </div>
          <Terminal onFirstUse={onFirstUse} />
        </div>
      </div>
    </SectionFrame>
  );
}
