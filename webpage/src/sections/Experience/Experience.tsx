import React, { useEffect, useRef } from 'react';
import { EXPERIENCE_HEADING, JOBS } from '../../content';
import { SectionFrame, TitleCard, Chip, Slab, SceneArt, Bubble } from '../../foundation';
import { skyPlate, stationPlate } from './scene';
import './Experience.css';

/** Split "RAiD, Republic of Singapore Air Force" into a loud name and a quieter parent line.
 *  The heading's text content stays exactly the content string. */
function splitCompany(company: string): [string, string | null] {
  const i = company.indexOf(', ');
  return i < 0 ? [company, null] : [company.slice(0, i + 1), company.slice(i + 2)];
}

/** Scale tier: the three most recent stops are the biggest, then two, then the rest. */
const tierOf = (i: number) => (i < 3 ? 1 : i < 5 ? 2 : 3);
/** How each station sign arrives, so eight stops are not one move eight times: swing, slide, stamp. */
const ARRIVALS = ['swing', 'slide', 'stamp'] as const;

/**
 * Arrival cue: the first time a stop's sign (or its bullets panel) rises past the lower fifth of the
 * screen, mark it; CSS plays a one-shot transform from that. Nothing is hidden before or after: the
 * marked element is in its resting place, readable, the whole time.
 */
function useArrivals(root: React.RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const ol = root.current;
    if (!ol || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        (el.classList.contains('sec-work__company') ? el.closest('li') ?? el : el).setAttribute('data-arrive', '');
        io.unobserve(el);
      }
    }, { rootMargin: '0px 0px -18% 0px' });
    ol.querySelectorAll('.sec-work__company, .sec-work__panel').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}

/**
 * #work: an elevated MRT platform at night. The jobs are stops on one line, newest first.
 * The painted platform is a sticky plate that pans along the platform while a train runs along the
 * track with the scroll; the line on the left is the spine, its hot rail lights up stop by stop.
 */
export function Experience() {
  const line = useRef<HTMLOListElement>(null);
  useArrivals(line);
  return (
    <SectionFrame
      id="work"
      shot="platform"
      labelledBy="work-title"
      className="sec-work"
      backdrop={
        <div className="sec-work__hold">
          <div className="sec-work__plate">
            <SceneArt build={skyPlate} preserve="xMaxYMid slice" />
          </div>
          <div className="sec-work__plate sec-work__pan">
            <SceneArt build={stationPlate} preserve="xMaxYMid slice" />
          </div>
        </div>
      }
    >
      <TitleCard id="work-title" className="sec-work__title">{EXPERIENCE_HEADING}</TitleCard>
      <ol className="sec-work__line" ref={line}>
        {JOBS.map((job, i) => {
          const [name, parent] = splitCompany(job.company);
          return (
            <li
              key={job.id}
              className={`sec-work__stop sec-work__stop--t${tierOf(i)} sec-work__stop--${ARRIVALS[i % 3]}${i === 0 ? ' sec-work__stop--now' : ''}`}
            >
              <span className="sec-work__track" aria-hidden="true">
                <span className="sec-work__hot" />
                <span className="sec-work__marker" />
                <span className="sec-work__spark" />
              </span>
              <h3 className="sec-work__company">
                <span className="sec-work__name">{name}</span>
                {parent ? <>{' '}<span className="sec-work__parent">{parent}</span></> : null}
              </h3>
              <div className="sec-work__meta">
                <Bubble as="p" tone="paper" tail="left" delay={140} className="sec-work__role">{job.role}</Bubble>
                <p className="sec-work__when"><span>{job.duration}</span></p>
              </div>
              <Slab className="sec-work__panel" cut="chamfer" shadow="ink">
                <ul className="sec-work__bullets">
                  {job.bullets.map((b, k) => <li key={k}>{b}</li>)}
                </ul>
                {job.tech.length ? (
                  <ul className="sec-work__tech">
                    {job.tech.map((t) => <Chip key={t} as="li">{t}</Chip>)}
                  </ul>
                ) : null}
              </Slab>
            </li>
          );
        })}
      </ol>
    </SectionFrame>
  );
}
