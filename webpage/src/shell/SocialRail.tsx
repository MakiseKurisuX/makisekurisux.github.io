import React, { useEffect, useState } from 'react';
import { SocialLinks } from '../foundation/components/SocialLinks/SocialLinks';
import './SocialRail.css';

/** Fixed social rail (large screens), on stage only between the hero and the footer, which have their own links. */
export function SocialRail() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const hero = document.getElementById('introduction');
    const foot = document.querySelector('.sec-footer');
    if (!hero || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    let heroIn = true, footIn = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.target === hero) heroIn = e.isIntersecting; else footIn = e.isIntersecting; });
      setOn(!heroIn && !footIn);
    }, { rootMargin: '0px 0px -40% 0px' });
    io.observe(hero);
    if (foot) io.observe(foot);
    return () => io.disconnect();
  }, []);
  return (
    <aside className={'et-rail' + (on ? ' is-on' : '')} aria-label="Social links">
      <SocialLinks variant="icons" inert={!on} />
    </aside>
  );
}
