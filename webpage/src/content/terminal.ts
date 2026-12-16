/* Verbatim site content, copied from CONTENT.md. Do not retype or edit by hand:
   `npm test` checks every string here against CONTENT.md. */

/** HERO-06 caption above the terminal. */
export const TERMINAL_CAPTION = "💻 Try typing a command below";
/** Window title and prompt glyph (section 6, chrome). */
export const TERMINAL_TITLE = 'ervin@portfolio ~ %';
export const TERMINAL_PROMPT = '❯';
/** TERM-01 */
export const TERMINAL_WELCOME = "Welcome to ervin.sh — Type \"help\" for available commands.";
/** TERM-02 */
export const TERMINAL_CLEARED = "Terminal cleared. Type \"help\" for commands.";
/** TERM-03, where cmd is the trimmed, lower-cased input. */
export const terminalNotFound = (cmd: string) => `Command not found: ${cmd}. Type "help" for available commands.`;
/** TERM-help .. TERM-pokemon: outputs are verbatim, including whitespace. `clear` is handled separately (TERM-02). */
export const TERMINAL_COMMANDS: Record<string, string> = {
  help: "Available commands:\n  about     - Learn about me\n  skills    - View my tech stack\n  experience - See my work history\n  contact   - Get my contact info\n  pokemon   - 🎮 A fun secret\n  clear     - Clear terminal\n\nPsst: play a song, check my stats,\nor start a battle.",
  about: "╔══════════════════════════════════════════╗\n║  Ervin Tan                               ║\n║  Software Engineer                       ║\n║  NUS Computer Science (AI + SWE)         ║\n║  Singapore Pokémon VGC National Champion ║\n╚══════════════════════════════════════════╝",
  skills: "> Languages:   Python, Java, C/C++, Go, TypeScript, SQL\n> Frameworks:  AWS, Terraform, Docker, React, FastAPI\n> AI/ML:       LangChain, LangGraph, RAG, PyTorch, HuggingFace\n> Libraries:   pandas, NumPy, Playwright, Selenium",
  experience: "[2026]      Visa                 | SWE Intern\n[2026]      GovTech Singapore    | SWE Intern\n[2025]      GIC Pte. Ltd.        | SWE Intern\n[2024-2025] Voltade              | SWE Intern\n[2024]      RSAF RAiD            | Data Engineer\n[2022-2023] RSAF RAiD            | Innovation Support\n[2021]      NCS Group            | Transformation Intern\n[2020-2021] Trustwave / Singtel  | Fullstack SWE Intern",
  contact: "📧 ervintan018@gmail.com\n🔗 github.com/MakiseKurisuX\n💼 linkedin.com/in/ervintanzh",
  pokemon: "⚔️ Singapore VGC National Champion 2025\n🏆 Top 8 Singapore Nationals x2\n🌏 Represented SG at Honolulu World Championships\n🎮 Manager-Emeritus, Snowbelle Blizzards (NPA)\n\n\"The same analytical rigor I apply to code,\n I bring to competitive Pokémon.\" 🐉",
};
