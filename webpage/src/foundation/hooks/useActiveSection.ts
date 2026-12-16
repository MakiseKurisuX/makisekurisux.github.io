import { useEffect, useState } from 'react';

/**
 * Nav id of the shot currently on screen: the last section whose top has passed 45% of the viewport.
 * Computed from positions, so fast jumps (End key, hash links) can't skip it. Shots without a nav entry
 * (tech stack, footer) return '' and nothing is highlighted.
 */
export function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    const nav = key.split('|');
    const shots = Array.from(document.querySelectorAll<HTMLElement>('main > section, .sec-footer'));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      let current = shots[0];
      shots.forEach((el) => { if (el.getBoundingClientRect().top <= line) current = el; });
      setActive(current && nav.includes(current.id) ? current.id : '');
    };
    const queue = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [key]);
  return active;
}
