import React from 'react';
import { PROJECTS_HEADING, PROJECTS } from '../../content';
import { SectionFrame, TitleCard, Chip, Icon, SceneLayer, SceneArt } from '../../foundation';
import { VIEWBOX, skylinePlate, deckPlate, lampPlate } from './projectsScene';
import './Projects.css';

/* Native pixel sizes of the two project images: frames never draw them larger than this. */
const NATIVE: Record<string, [number, number]> = { 'PROJ-01': [220, 222], 'PROJ-02': [400, 300] };

/**
 * #projects: the car-park roof after the rain. Two splash panels face off across the frame on opposing cants;
 * each whole panel is one link (new tab). Hover, focus and press play the section's one signature move:
 * a pull-back, a lunge toward the rival panel, and a settle.
 */
export function Projects() {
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
        {PROJECTS.map((pr, i) => {
          const [w, h] = NATIVE[pr.id] ?? [400, 300];
          const kind = w / h > 1.15 ? 'wide' : 'tile';
          return (
            <li key={pr.id} className={`sec-projects__item sec-projects__item--${i % 2 ? 'b' : 'a'}`}>
              <a
                className={`sec-projects__panel sec-projects__panel--${kind}`}
                href={pr.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sec-projects__lines" aria-hidden="true" />
                <span className="sec-projects__slab" aria-hidden="true" />
                <span className="sec-projects__shot">
                  <img src={pr.image} alt={pr.imageAlt} width={w} height={h} loading="lazy" decoding="async" />
                </span>
                <span className="sec-projects__go" aria-hidden="true"><Icon name="external" size={22} /></span>
                <span className="sec-projects__body">
                  <h3 className="sec-projects__title">{pr.title}</h3>
                  <p className="sec-projects__desc">{pr.description}</p>
                  <ul className="sec-projects__tech">
                    {pr.tech.map((t) => <Chip as="li" key={t}>{t}</Chip>)}
                  </ul>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </SectionFrame>
  );
}
