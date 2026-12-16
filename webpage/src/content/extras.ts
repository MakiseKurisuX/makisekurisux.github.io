/* The playful extras in "Beyond Code" (added 2026-12-16 at the owner's request; see CONTENT.md INT-09..11, TERM-secret). */

export type Track = { id: string; title: string; artist: string; lang?: string };

/** INT-09 */
export const SONGS_HEADING = "What I'm Listening To";
/** INT-10: the owner's picks. id = YouTube video id. */
export const TRACKS: Track[] = [
  { id: 'j9Sn1nFGQQ8', title: 'Color Your Night', artist: 'Lotus Juice' },
  { id: 'H6Iq0Mh0tEY', title: 'Roaris', artist: 'AcuticNotes' },
  { id: 'Fu2Oa7KVzQ8', title: '雪唄 (yukiuta)', artist: 'Myuk', lang: 'ja' },
];
/** INT-11: just for fun. Levels run 1 to 5: change a number here and the chart and terminal both follow. */
export const STATS_HEADING = 'Character Stats';
export const STAT_MAX = 5;
export const STATS: { label: string; level: number }[] = [
  { label: 'Python', level: 5 },
  { label: 'Karaoke', level: 3 },
  { label: 'Prediction', level: 5 },
  { label: 'Caffeine', level: 4 },
  { label: 'Sleep', level: 1 },
];

/** TERM-secret: commands that work but are only hinted at in `help`. */
export const TERMINAL_SECRETS: Record<string, string> = {
  song: "🎧 On rotation:\n" + TRACKS.map((t) => `  ♪ ${t.title} - ${t.artist}`).join('\n') + "\n\nPress play in Beyond Code, just below.",
  stats: STATS.map((s) => `${s.label.padEnd(11)} ${'■'.repeat(s.level)}${'□'.repeat(STAT_MAX - s.level)} ${s.level}/${STAT_MAX}`).join('\n'),
  battle: "A wild RECRUITER appeared!\nGo! ERVIN!\n\nRECRUITER used TECHNICAL INTERVIEW!\nERVIN used PROTECT!\nERVIN used RESUME!\nIt's super effective!\n\nRECRUITER wants to talk! Type \"contact\".",
  sudo: "Nice try. Did you mean \"sudo hire ervin\"?",
  'sudo hire ervin': "[sudo] password for recruiter: ********\nAccess granted. ✔\nNext step: type \"contact\".",
};
