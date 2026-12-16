/* JS mirrors of tokens that JS needs (breakpoints, motion timings). The CSS variables in src/styles/tokens.css are the source of truth. */
export const BREAKPOINTS = { sm: 480, md: 768, lg: 1024, xl: 1440 } as const;
export const MOTION = {
  anticipate: { ms: 90, ease: 'cubic-bezier(0.5, 0, 0.9, 0.45)' },
  snap: { ms: 130, ease: 'cubic-bezier(0.05, 0.9, 0.1, 1)' },
  settle: { ms: 260, ease: 'cubic-bezier(0.3, 1.55, 0.5, 1)' },
  smash: { ms: 180, ease: 'cubic-bezier(0.2, 1.6, 0.4, 1)' },
  cut: { ms: 0, ease: 'steps(1, end)' },
  wipe: { ms: 420, ease: 'cubic-bezier(0.7, 0, 0.2, 1)' },
} as const;
