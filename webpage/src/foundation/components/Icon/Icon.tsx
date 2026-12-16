import React from 'react';

/* Original line icons, drawn for this site on a 24 grid with square caps (ink style).
   github = a commit graph with a merge; linkedin = a profile card; neither copies a brand mark. */
const PATHS: Record<string, string> = {
  github: 'M6 3v18M6 8c0 4 12 1 12 6v1M18 15v6M3.5 5.5 6 3l2.5 2.5M15.5 18.5 18 21l2.5-2.5',
  linkedin: 'M3 5h18v14H3zM7 10.5a1.8 1.8 0 1 0 0-.1M5 16c.4-2 3.6-2 4 0M12 9h6M12 12.5h6M12 16h4',
  mail: 'M3 5h18v14H3zM3 5l9 8 9-8',
  download: 'M12 3v11m0 0-4.5-4.5M12 14l4.5-4.5M4 17v3h16v-3',
  sun: 'M12 7.5a4.5 4.5 0 1 0 .01 0M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  arrowDown: 'M12 3v17m0 0-7-7m7 7 7-7',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  terminal: 'M3 4h18v16H3zM7 9l3 3-3 3M12 15h5',
  play: 'M6 3.5v17L20.5 12z',
  close: 'M5 5l14 14M19 5 5 19',
};
export type IconName = keyof typeof PATHS;

type Props = { name: IconName; size?: number; className?: string; strokeWidth?: number };

/** Decorative icon (aria-hidden). Give the parent control a text label or aria-label. */
export function Icon({ name, size = 20, className, strokeWidth = 2.4 }: Props) {
  return (
    <svg className={'et-icon' + (className ? ' ' + className : '')} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill={name === 'moon' || name === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}
