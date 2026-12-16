/* Painter: collects flat fills in paint order and emits compact SVG.
   Consecutive fills with the same tone and opacity merge into one <path>, which keeps the DOM small
   (a whole building is a few dozen elements, not thousands).
   Tones are CSS classes (scene.css) bound to --sc-* variables, so one drawing serves both lighting states. */

export type Tone =
  | 'sky0' | 'sky1' | 'sky2'
  | 'cloud1' | 'cloud2' | 'cloud3' | 'cloudlit1' | 'cloudlit2' | 'cloudlit3'
  | 'far' | 'farlit'
  | 'deep' | 'body' | 'mid' | 'lit' | 'rim' | 'ink'
  | 'corridor' | 'warm' | 'glass' | 'accent' | 'signaloff' | 'figure' | 'lamp'
  | 'cloth1' | 'cloth2' | 'cloth3'
  | 'wet' | 'puddle' | 'page';

type Run = { tone: Tone; op: number; d: string[]; cls?: string };

export class Painter {
  private out: string[] = [];
  private run: Run | null = null;

  /** Fill one or more path-data strings with a tone. opacity < 1 is allowed but use it sparingly. */
  fill(tone: Tone, d: string | string[], opacity = 1, extraClass?: string): this {
    const op = Math.round(opacity * 100) / 100;
    if (!this.run || this.run.tone !== tone || this.run.op !== op || this.run.cls !== extraClass) {
      this.flush();
      this.run = { tone, op, d: [], cls: extraClass };
    }
    if (Array.isArray(d)) this.run.d.push(...d);
    else this.run.d.push(d);
    return this;
  }

  /** Insert raw SVG markup (a <g>, a gradient rect...). Breaks the current merge run. */
  raw(markup: string): this {
    this.flush();
    this.out.push(markup);
    return this;
  }

  /** Start/end a group, e.g. to tag a part of the drawing for the opening camera or for a theme-only element. */
  open(attrs: string): this { return this.raw(`<g ${attrs}>`); }
  close(): this { return this.raw('</g>'); }

  private flush() {
    const r = this.run;
    if (!r || !r.d.length) { this.run = null; return; }
    const cls = 't-' + r.tone + (r.cls ? ' ' + r.cls : '');
    this.out.push(`<path class="${cls}"${r.op < 1 ? ` opacity="${r.op}"` : ''} d="${r.d.join('')}"/>`);
    this.run = null;
  }

  toString(): string {
    this.flush();
    return this.out.join('');
  }
}

/** Number of SVG elements a markup string will create (for budgets in tests and docs). */
export const countElements = (svg: string) => (svg.match(/<(path|rect|g|circle|ellipse|polygon|line|linearGradient|stop)\b/g) || []).length;
