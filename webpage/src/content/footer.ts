/* Verbatim site content, copied from CONTENT.md. Do not retype or edit by hand:
   `npm test` checks every string here against CONTENT.md. */

/** FTR-04: year computed at runtime. */
export const copyright = (year: number = new Date().getFullYear()) => `© ${year} Ervin Tan`;
