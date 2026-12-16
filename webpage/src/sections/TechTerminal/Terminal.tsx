import React, { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Bubble, BubbleMark } from '../../foundation';
import { TERMINAL_CAPTION, TERMINAL_TITLE, TERMINAL_PROMPT, TERMINAL_WELCOME, TERMINAL_CLEARED, terminalNotFound, TERMINAL_COMMANDS, TERMINAL_SECRETS } from '../../content';

/** input = an echoed command; out = a command's verbatim output (kept on its columns);
 *  note = a one-line message (welcome, cleared, not found), which may wrap. */
type Entry = { id: number; kind: 'input' | 'out' | 'note'; text: string };

const COMMANDS: Record<string, string> = { ...TERMINAL_COMMANDS, ...TERMINAL_SECRETS };
const has = (k: string) => Object.prototype.hasOwnProperty.call(COMMANDS, k);

/**
 * The baseline terminal (CONTENT.md section 6), behaviour for behaviour: trimmed + lower-cased lookup,
 * `clear` resets to one line and is not added to the recall list, an empty line echoes a prompt,
 * ArrowUp/ArrowDown recall, a click on the screen focuses the input, the output scrolls inside itself.
 * Fixed: the input is labelled by the caption, output is a polite live log, Tab leaves normally,
 * nothing autofocuses or scrolls the page, the input is 16px (no iOS zoom), text is never parsed as HTML.
 */
export function Terminal({ onFirstUse }: { onFirstUse?: () => void }) {
  const nextId = useRef(1);
  const [history, setHistory] = useState<Entry[]>([{ id: 0, kind: 'note', text: TERMINAL_WELCOME }]);
  const [currentInput, setCurrentInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const used = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<HTMLDivElement>(null);
  // n = commands run so far; ok = whether the last one was known. Drives the reaction mark, the glow sweep
  // and the screen jolt (each restarts by remounting or by alternating a value, never by measuring layout).
  const [runs, setRuns] = useState({ n: 0, ok: true });

  // the first glow sweep waits until the terminal is actually on screen
  useEffect(() => {
    const el = termRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.setAttribute('data-enter', '');
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // keep the newest line in view, inside the log only (never moves the page)
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  const entry = (kind: Entry['kind'], text: string): Entry => ({ id: nextId.current++, kind, text });

  const handleCommand = (cmd: string) => {
    if (!used.current) { used.current = true; onFirstUse?.(); }
    const trimmed = cmd.trim().toLowerCase();
    if (trimmed !== '') setRuns((r) => ({ n: r.n + 1, ok: trimmed === 'clear' || has(trimmed) }));
    if (trimmed === 'clear') {
      if (logRef.current) logRef.current.scrollLeft = 0;
      setHistory([entry('note', TERMINAL_CLEARED)]);
      return;
    }
    const next = [...history, entry('input', cmd)];
    if (has(trimmed)) next.push(entry('out', COMMANDS[trimmed]));
    else if (trimmed !== '') next.push(entry('note', terminalNotFound(trimmed)));
    setHistory(next);
    setCommandHistory((prev) => [cmd, ...prev]);
    setHistoryIndex(-1);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCommand(currentInput);
      setCurrentInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const i = historyIndex + 1;
        setHistoryIndex(i);
        setCurrentInput(commandHistory[i]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const i = historyIndex - 1;
        setHistoryIndex(i);
        setCurrentInput(commandHistory[i]);
      } else {
        setHistoryIndex(-1);
        setCurrentInput('');
      }
    }
  };

  // a click anywhere on the screen puts the caret in the input, unless the visitor is selecting text to copy
  const focusInput = () => {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="sec-tech__term" ref={termRef}>
      {/* the caption, moved into a bubble that points down at the screen; it is still the input's label */}
      <Bubble tone="paper" tail="left" className="sec-tech__bubble">
        <label className="sec-tech__caption" htmlFor="tech-term-input">{TERMINAL_CAPTION}</label>
      </Bubble>
      <div className="sec-tech__screen" onClick={focusInput} data-run={runs.n === 0 ? undefined : runs.n % 2 ? 'a' : 'b'}>
        <span className="sec-tech__fx" aria-hidden="true"><span key={runs.n} className="sec-tech__sweep" /></span>
        {/* the terminal's own reaction, perched on its top edge: typing dots, then ! (known command) or ? */}
        <BubbleMark
          key={runs.n}
          kind={runs.n === 0 ? 'dots' : runs.ok ? '!' : '?'}
          tone={runs.n === 0 ? 'ink' : 'hot'}
          tail="left"
          className="sec-tech__react"
        />
        <div className="sec-tech__bar">
          <span className="sec-tech__marks" aria-hidden="true"><i /><i /><i /></span>
          <span id="tech-term-title" className="sec-tech__bar-title">{TERMINAL_TITLE}</span>
        </div>
        {/* role=log: new lines are announced politely; focusable so keyboard users can scroll wide output */}
        <div ref={logRef} className="sec-tech__log" role="log" aria-labelledby="tech-term-title" tabIndex={0}>
          {history.map((h) =>
            h.kind === 'input' ? (
              <div key={h.id} className="sec-tech__line sec-tech__line--in">
                <span className="sec-tech__glyph" aria-hidden="true">{TERMINAL_PROMPT} </span>{h.text}
              </div>
            ) : (
              <div key={h.id} className={`sec-tech__line sec-tech__line--${h.kind}`}>{h.text}</div>
            ),
          )}
        </div>
        <div className="sec-tech__prompt">
          <span className="sec-tech__glyph" aria-hidden="true">{TERMINAL_PROMPT}</span>
          <span className="sec-tech__field">
            <input
              ref={inputRef}
              id="tech-term-input"
              className="sec-tech__input"
              type="text"
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
            />
            {currentInput === '' ? <span className="sec-tech__cursor" aria-hidden="true" /> : null}
          </span>
        </div>
      </div>
    </div>
  );
}
