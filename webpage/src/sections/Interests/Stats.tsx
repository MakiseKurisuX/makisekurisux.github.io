import React from 'react';
import { STATS, STATS_HEADING, STAT_MAX } from '../../content';
import { TitleCard, usePopOnce } from '../../foundation';

const CX = 220, CY = 190, R = 130;
const at = (i: number, r: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / STATS.length;
  return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
};
const ring = (r: (i: number) => number) => STATS.map((_, i) => at(i, r(i)).map((n) => n.toFixed(1)).join(',')).join(' ');

/** A game status screen: one point per stat. The drawing is decorative; the list beside it carries the values. */
export function Stats() {
  const ref = usePopOnce<HTMLDivElement>();
  return (
    <div className="sec-interests__stats">
      <TitleCard as="h3" size="s" className="sec-interests__extra-title">{STATS_HEADING}</TitleCard>
      <div ref={ref} className="sec-interests__status">
        <svg viewBox="0 0 440 356" aria-hidden="true" focusable="false">
          {Array.from({ length: STAT_MAX }, (_, k) => (
            <polygon key={k} className="sec-interests__web" points={ring(() => (R * (k + 1)) / STAT_MAX)} />
          ))}
          {STATS.map((s, i) => { const [x, y] = at(i, R); return <line key={s.label} className="sec-interests__web" x1={CX} y1={CY} x2={x} y2={y} />; })}
          <g className="sec-interests__shape">
            <polygon className="sec-interests__shape-shadow" points={ring((i) => (R * STATS[i].level) / STAT_MAX)} transform="translate(7 7)" />
            <polygon className="sec-interests__shape-fill" points={ring((i) => (R * STATS[i].level) / STAT_MAX)} />
          </g>
          {STATS.map((s, i) => {
            const [x, y] = at(i, R + 14);
            const anchor = Math.abs(x - CX) < 2 ? 'middle' : x > CX ? 'start' : 'end';
            const low = y > CY + 60;
            const side = anchor !== 'middle' && !low; // the level drops to its own line, so a long name still fits
            return (
              <text key={s.label} className="sec-interests__stat" x={low ? x + (x > CX ? -34 : 34) : x} y={low ? y + 18 : y} textAnchor={anchor}>
                {s.label} <tspan className="sec-interests__stat-level" {...(side ? { x, dy: 27 } : null)}>{s.level}</tspan>
              </text>
            );
          })}
        </svg>
        <ul className="sec-interests__sr">
          {STATS.map((s) => <li key={s.label}>{`${s.label}: ${s.level} out of ${STAT_MAX}`}</li>)}
        </ul>
      </div>
    </div>
  );
}
