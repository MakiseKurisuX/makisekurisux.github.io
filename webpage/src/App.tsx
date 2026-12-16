import React from 'react';
import { Nav } from './shell/Nav';
import { SocialRail } from './shell/SocialRail';
import { SceneCut } from './foundation/components/SceneCut/SceneCut';
import { useHashScroll } from './foundation/hooks/useHashScroll';
import { Hero } from './sections/Hero/Hero';
import { TechTerminal } from './sections/TechTerminal/TechTerminal';
import { Experience } from './sections/Experience/Experience';
import { Projects } from './sections/Projects/Projects';
import { Interests } from './sections/Interests/Interests';
import { Footer } from './sections/Footer/Footer';

/* Page order = the night as a sequence of shots, with what recruiters look for first:
   street (hero) → platform (experience) → rooftop (projects) → void deck (stack + terminal)
   → overpass (interests) → kerb (footer). Each SceneCut is a slab over the seam between two shots. */
export default function App() {
  useHashScroll();
  return (
    <>
      <a className="et-skiplink" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <SceneCut type="slash" />
        <Experience />
        <SceneCut type="burst" />
        <Projects />
        <SceneCut type="shutter" />
        <TechTerminal />
        <SceneCut type="slash" flip />
        <Interests />
        <SceneCut type="shutter" />
      </main>
      <Footer />
      <SocialRail />
    </>
  );
}
