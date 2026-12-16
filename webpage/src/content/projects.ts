/* Verbatim site content, copied from CONTENT.md. Do not retype or edit by hand:
   `npm test` checks every string here against CONTENT.md. */

import appIcon from '../images/AppIcon.png';
import thumbnail from '../images/Thumbnail.jpg';
/** PROJ-00 */
export const PROJECTS_HEADING = "Featured Projects";
export type Project = { id: string; title: string; description: string; link: string; image: string; imageAlt: string; tech: string[] };
/** PROJ-01, PROJ-02. Each card is one link (new tab). Image alt = title. */
export const PROJECTS: Project[] = [
  { id: "PROJ-01", title: "MindConnect", description: "Mental Health Application for Students", link: "https://github.com/MakiseKurisuX/MindConnect", image: appIcon, imageAlt: "MindConnect", tech: ["React Native","TypeScript","Node.js","Firebase"] },
  { id: "PROJ-02", title: "Project Crisis", description: "Adversarial Machine Learning CTF", link: "https://github.com/MakiseKurisuX/CTF-Crisis", image: thumbnail, imageAlt: "Project Crisis", tech: ["Python","scikit-learn","Flask","Docker"] },
];
