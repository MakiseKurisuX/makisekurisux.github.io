import React, { useEffect, useRef } from 'react';
import { PROJECTS_HEADING, PROJECTS } from '../../content';
import type { Project } from '../../content/projects';
import { SectionFrame, TitleCard, Chip, Icon, Bubble, SceneLayer, SceneArt } from '../../foundation';
import { VIEWBOX, skylinePlate, deckPlate, lampPlate } from './projectsScene';
import './Projects.css';

/* Native pixel sizes of the project images: frames never draw them larger than this. */
const NATIVE: Record<string, [number, number]> = { 'PROJ-03': [720, 376], 'PROJ-01': [220, 222], 'PROJ-02': [400, 300] };

/** Sets data-entered on the element the first time it is properly on screen. CSS plays the one-shot entrance
 *  from that; the resting (and pre-trigger) state is the finished layout, so nothing ever waits on it. */
function useFirstSight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.setAttribute('data-entered', '');
      io.disconnect();
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/**
 * One project. A project with a `link` is a single whole-panel link (new tab) with the hover/focus/press moves;
 * without one it is a plain article: no anchor, not focusable, nothing that suggests clicking.
 */
function ProjectPanel({ pr, lead, side }: { pr: Project; lead?: boolean; side: 'a' | 'b' }) {
  const [w, h] = NATIVE[pr.id] ?? [400, 300];
  const titleId = `proj-${pr.id.toLowerCase()}-title`;
  const linked = Boolean(pr.link);
  const cls = ['sec-projects__panel', lead ? 'sec-projects__panel--lead' : `sec-projects__panel--${w / h > 1.15 ? 'wide' : 'tile'}`, linked ? 'is-link' : 'is-static'].join(' ');

  const inner = (
    <>
      <span className="sec-projects__lines" aria-hidden="true" />
      <span className="sec-projects__slab" aria-hidden="true" />
      {linked ? <span className="sec-projects__sweep" aria-hidden="true" /> : null}
      {lead ? <span className="sec-projects__hazard" aria-hidden="true" /> : null}
      <span className={lead ? 'sec-projects__logo' : 'sec-projects__shot'}>
        {lead ? <span className="sec-projects__impact" aria-hidden="true" /> : null}
        <img src={pr.image} alt={pr.imageAlt} width={w} height={h} loading="lazy" decoding="async" />
      </span>
      {linked ? <span className="sec-projects__go" aria-hidden="true"><Icon name="external" size={22} /></span> : null}
      <div className="sec-projects__body">
        <h3 className="sec-projects__title" id={titleId}>
          {/* words never split at their own hyphens ("Self-Play" stays whole); the text itself is unchanged */}
          {pr.title.split(' ').map((word, k) => <React.Fragment key={k}>{k ? ' ' : null}<span className="sec-projects__word">{word}</span></React.Fragment>)}
        </h3>
        <Bubble
          as="p"
          tone={lead ? 'paper' : 'ink'}
          tail={side === 'b' && !lead ? 'right' : 'left'}
          delay={lead ? 380 : 120}
          className="sec-projects__desc"
        >
          {pr.description}
        </Bubble>
        <ul className="sec-projects__tech">
          {pr.tech.map((t) => <Chip as="li" key={t}>{t}</Chip>)}
        </ul>
      </div>
    </>
  );

  return linked ? (
    <a className={cls} href={pr.link} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <article className={cls} aria-labelledby={titleId}>
      {inner}
    </article>
  );
}

/** The headline project: slashes in, slams down, and its logo lands with an impact, once, on first sight. */
function LeadItem({ pr }: { pr: Project }) {
  const ref = useFirstSight<HTMLLIElement>();
  return (
    <li ref={ref} className="sec-projects__item sec-projects__item--lead">
      <span className="sec-projects__speed" aria-hidden="true" />
      <span className="sec-projects__slash" aria-hidden="true" />
      <ProjectPanel pr={pr} lead side="a" />
    </li>
  );
}

/**
 * #projects: the car-park roof after the rain. The headline project takes the top of the frame as a big
 * "challenger" panel; the other two face off below it on opposing cants.
 */
export function Projects() {
  const [lead, ...rest] = PROJECTS;
  return (
    <SectionFrame
      id="projects"
      shot="rooftop"
      className="sec-projects"
      labelledBy="projects-title"
      backdrop={<>
        <SceneLayer depth={0.85}><SceneArt build={skylinePlate} viewBox={VIEWBOX} /></SceneLayer>
        <SceneLayer depth={0.4}><SceneArt build={deckPlate} viewBox={VIEWBOX} /></SceneLayer>
        <SceneLayer depth={0.25}><SceneArt build={lampPlate} viewBox={VIEWBOX} /></SceneLayer>
      </>}
    >
      <TitleCard id="projects-title" className="sec-projects__heading">{PROJECTS_HEADING}</TitleCard>
      <ul className="sec-projects__stage">
        <LeadItem pr={lead} />
        {rest.map((pr, i) => (
          <li key={pr.id} className={`sec-projects__item sec-projects__item--${i % 2 ? 'b' : 'a'}`}>
            <ProjectPanel pr={pr} side={i % 2 ? 'b' : 'a'} />
          </li>
        ))}
      </ul>
    </SectionFrame>
  );
}
