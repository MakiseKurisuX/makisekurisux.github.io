import React, { useEffect, useRef, useState } from 'react';
import { copyright, SOCIAL } from '../../content';
import { SectionFrame, SceneLayer, SceneArt, Icon, Bubble, useReducedMotion } from '../../foundation';
import { skyPlate, streetPlate, kerbPlate } from './footerScene';
import './Footer.css';

/** go = walk (static default); stop = red, traffic streaming; changed = walk, reached by the change itself
 *  (only then do the beep pop and the walk cycle play) */
type SignalState = 'go' | 'stop' | 'changed';

/**
 * The signal's one change. The walking state is the composed default (no JS, reduced motion, landing here
 * directly). With motion allowed and the footer still well below the fold, the set is armed on the red
 * standing figure with traffic streaming past; once the shot is on screen it holds a beat (long enough to see
 * the traffic), then cuts to walking in a single hard step: the trails stop, the crossing beeps, the man walks.
 */
function useSignalChange(ref: React.RefObject<HTMLElement | null>, reduced: boolean): SignalState {
  const [state, setState] = useState<SignalState>('go');
  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || typeof IntersectionObserver === 'undefined') { setState('go'); return; }
    if (el.getBoundingClientRect().top < window.innerHeight * 1.5) return; // already close: no change to show
    setState('stop');
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(() => setState('changed'), 1500);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, [ref, reduced]);
  return state;
}

/** The last shot: the kerb, the crossing, the signal on walk. Contact links lead; the copyright closes. */
export function Footer() {
  const setRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const signal = useSignalChange(setRef, reduced);
  return (
    <SectionFrame
      as="footer"
      shot="kerb"
      className="sec-footer"
      backdrop={
        <div ref={setRef} className="sec-footer__set" data-signal={signal === 'stop' ? 'stop' : 'go'} data-changed={signal === 'changed' ? '' : undefined}>
          <div className="sec-footer__rig">
            <SceneLayer depth={0.8}><div className="sec-footer__cam"><SceneArt build={skyPlate} /></div></SceneLayer>
            <SceneLayer depth={0.35}><div className="sec-footer__cam"><SceneArt build={streetPlate} /></div></SceneLayer>
            <SceneLayer depth={-0.12}><div className="sec-footer__cam"><SceneArt build={kerbPlate} /></div></SceneLayer>
          </div>
        </div>
      }
    >
      <ul className="sec-footer__links">
        {SOCIAL.map((s) => (
          <li key={s.key} className={`sec-footer__item sec-footer__item--${s.key}`}>
            <a
              href={s.href}
              className="sec-footer__link"
              {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
            >
              <span className="sec-footer__face">
                <Icon name={s.key === 'email' ? 'mail' : s.key} size={30} strokeWidth={2.6} className="sec-footer__icon" />
                <span className="sec-footer__label">{s.label}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Bubble as="p" tone="ink" tail="left" className="sec-footer__copy">{copyright()}</Bubble>
    </SectionFrame>
  );
}
