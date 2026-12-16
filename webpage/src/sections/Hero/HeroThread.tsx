import React, { useEffect, useRef, useState } from 'react';
import { HERO_LINES, AVATAR } from '../../content';
import { Bubble, BubbleMark, ImageFrame } from '../../foundation/components';
import { ink, Pt } from '../../foundation/art/ink';

const TONES = ['paper', 'ink', 'paper', 'hot'] as const;

/**
 * The four HERO_LINES as a message thread sent by the avatar: a real list in reading order, one Bubble per line,
 * joined to the avatar by a jagged ink wire (decorative, measured from layout and redrawn on resize).
 * The wire runs down the bubbles' tails: on the left of the thread on wide screens, on the right on phones
 * (where the sender sits beside the title).
 */
const NARROW = '(max-width: 600px)';
/** phones put the sender beside the title, so the thread hangs from the right: tails point right there */
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof matchMedia === 'function' && matchMedia(NARROW).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia(NARROW), on = () => setNarrow(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return narrow;
}

export function HeroThread() {
  const side = useNarrow() ? 'right' : 'left';
  const wire = useRef<SVGSVGElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sender = useRef<HTMLDivElement>(null);

  // drawn after paint (decoration): measuring here never forces a layout inside the first render task
  useEffect(() => {
    const svg = wire.current, ul = list.current, av = sender.current;
    if (!svg || !ul || !av) return;
    const segs = Array.from(svg.querySelectorAll<SVGGElement>('.hero__wire-seg'));
    let last = '';
    const draw = () => {
      const lis = Array.from(ul.children) as HTMLElement[];
      if (!lis.length || !av.offsetWidth) return;
      const cs = getComputedStyle(ul);
      const right = lis[0].classList.contains('et-bubble--tail-right');
      const tail = parseFloat(cs.getPropertyValue('--b-tail')) || 34;
      const tw = tail + 12, th = (tw * 34) / 44;
      // the tail tip of each bubble (Bubble.css: tail box left/right -(tail + 2), bottom 12%, tip at 31/34 of its height)
      const tips: Pt[] = lis.map((li) => {
        const y = li.offsetTop + li.offsetHeight * 0.88 - th + (th * 31) / 34;
        return [right ? li.offsetLeft + li.offsetWidth + tail + 2 : li.offsetLeft - tail - 2, y];
      });
      const start: Pt = right
        ? [av.offsetLeft + av.offsetWidth * 0.66, av.offsetTop + av.offsetHeight - 10]
        : [av.offsetLeft + av.offsetWidth - 14, av.offsetTop + av.offsetHeight * 0.42];
      const pts = [start, ...tips];
      const key = pts.map((p) => p.map(Math.round).join(',')).join(' ');
      if (key === last) return;
      last = key;
      segs.forEach((g, i) => {
        const a = pts[i], b = pts[i + 1];
        if (!b) return;
        const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
        const nx = -dy / m, ny = dx / m, j = (i % 2 ? -1 : 1) * Math.min(16, m * 0.2);
        // a lightning step: kick out, cut back across, land on the tail
        const path: Pt[] = [a, [a[0] + dx * 0.42 + nx * j, a[1] + dy * 0.42 + ny * j], [a[0] + dx * 0.58 - nx * j, a[1] + dy * 0.58 - ny * j], b];
        const [under, core] = Array.from(g.children) as SVGPathElement[];
        under.setAttribute('d', ink(path, 10, 11, 9, 1));
        core.setAttribute('d', ink(path, 5, 6, 4, 1));
        g.style.transformOrigin = `${a[0].toFixed(1)}px ${a[1].toFixed(1)}px`;
      });
    };
    draw();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null;
    ro?.observe(ul);
    ro?.observe(av);
    window.addEventListener('resize', draw);
    document.fonts?.ready.then(draw, () => {});
    return () => { ro?.disconnect(); window.removeEventListener('resize', draw); };
  }, [side]);

  return (
    <>
      <svg ref={wire} className="hero__wire" aria-hidden="true" focusable="false">
        {HERO_LINES.map((_, i) => (
          <g key={i} className="hero__wire-seg"><path className="hero__wire-under" /><path className="hero__wire-core" /></g>
        ))}
      </svg>
      <div ref={sender} className="hero__sender">
        <ImageFrame className="hero__avatar" src={AVATAR.src} alt={AVATAR.alt} width={AVATAR.width} height={AVATAR.height} ratio="4 / 5" load="idle" position="38% 30%" />
        <BubbleMark kind="!" tone="ink" tail="none" className="hero__react" />
      </div>
      <ul ref={list} className="hero__lines">
        {HERO_LINES.map((l, i) => (
          <Bubble key={i} as="li" tone={TONES[i]} tail={side} className={`hero__line hero__line--${i + 1}`}>{l}</Bubble>
        ))}
      </ul>
    </>
  );
}
