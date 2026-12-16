/* Verbatim site content, copied from CONTENT.md. Do not retype or edit by hand:
   `npm test` checks every string here against CONTENT.md. */

export const EMAIL = "ervintan018@gmail.com";
export const PERSON_NAME = "Ervin Tan";

export type NavItem = { id: 'introduction' | 'work' | 'projects' | 'interests'; label: string; href: string };
/** NAV-01, in order. */
export const NAV: NavItem[] = [
  { id: "introduction", label: "Home", href: "#introduction" },
  { id: "work", label: "Experience", href: "#work" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "interests", label: "Interests", href: "#interests" },
];

export type SocialItem = { key: 'github' | 'linkedin' | 'email'; label: string; href: string; external: boolean };
/** SOC-01..03 / FTR-01..03. Label is the old tooltip text, shown as visible text or tooltip. */
export const SOCIAL: SocialItem[] = [
  { key: 'github', label: "GitHub", href: "https://github.com/MakiseKurisuX", external: true },
  { key: 'linkedin', label: "LinkedIn", href: "https://www.linkedin.com/in/ervintanzh", external: true },
  { key: 'email', label: "Email", href: "mailto:ervintan018@gmail.com", external: false },
];

/** INTRO-02: the opening's skip control. */
export const SKIP_LABEL = "Skip →";
/** INTRO-03: sessionStorage key that makes the opening play once per browser session. */
export const OPENING_SESSION_KEY = 'hasVisitedSite';
