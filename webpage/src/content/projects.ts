/* Verbatim site content, copied from CONTENT.md. Do not retype or edit by hand:
   `npm test` checks every string here against CONTENT.md. */

import appIcon from '../images/AppIcon.png';
import thumbnail from '../images/Thumbnail.jpg';
import champions from '../images/PokemonChampions.webp';
/** PROJ-00 */
export const PROJECTS_HEADING = "Featured Projects";
export type Project = { id: string; title: string; description: string; link?: string; image: string; imageAlt: string; tech: string[] };
/** PROJ-01 to PROJ-03. A card with a link is one link (new tab); PROJ-03 has no link, by the owner's decision. Image alt = title. */
export const PROJECTS: Project[] = [
  { id: "PROJ-03", title: "Pokémon VGC Self-Play Agent", description: "Built a self-play RL agent for competitive Pokémon doubles (VGC) that reached top 10 on Showdown's Bo3 ladder.", image: champions, imageAlt: "Pokémon VGC Self-Play Agent", tech: ["Python","PyTorch","Rust"] },
  { id: "PROJ-01", title: "MindConnect", description: "Mental Health Application for Students", link: "https://github.com/MakiseKurisuX/MindConnect", image: appIcon, imageAlt: "MindConnect", tech: ["React Native","TypeScript","Node.js","Firebase"] },
  { id: "PROJ-02", title: "Project Crisis", description: "Adversarial Machine Learning CTF", link: "https://github.com/MakiseKurisuX/CTF-Crisis", image: thumbnail, imageAlt: "Project Crisis", tech: ["Python","scikit-learn","Flask","Docker"] },
];
