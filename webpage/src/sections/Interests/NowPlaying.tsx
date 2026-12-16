import React, { useEffect, useRef, useState } from 'react';
import { SONGS_HEADING, TRACKS } from '../../content';
import { TitleCard, Icon } from '../../foundation';

const HOST = 'https://www.youtube-nocookie.com';
const ENDED = 0;

/**
 * "What I'm listening to": a record, then YouTube's own player once a visitor presses play. Nothing is
 * requested from YouTube before that. Each visit starts on a random track, and when one ends the next begins.
 */
export function NowPlaying() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * TRACKS.length));
  const [started, setStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const track = TRACKS[index];

  const play = (i: number) => { setIndex(i); setStarted(true); };

  // the embedded player reports its state by postMessage once asked to; no YouTube script is loaded
  useEffect(() => {
    if (!started) return;
    let done = false; // the end can be reported more than once
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== HOST || e.source !== frameRef.current?.contentWindow || typeof e.data !== 'string') return;
      let state: unknown;
      try { state = JSON.parse(e.data)?.info?.playerState; } catch { return; }
      if (state === ENDED && !done) { done = true; setIndex((i) => (i + 1) % TRACKS.length); }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [started, index]);

  return (
    <div className="sec-interests__songs">
      <TitleCard as="h3" size="s" counter className="sec-interests__extra-title">{SONGS_HEADING}</TitleCard>
      <div className="sec-interests__player">
        <div className="sec-interests__stage" ref={stageRef} tabIndex={-1} role="group" aria-label="Player">
          {started ? (
            <iframe
              key={track.id}
              ref={frameRef}
              src={`${HOST}/embed/${track.id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
              title={`${track.title} by ${track.artist}`}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={(e) => e.currentTarget.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), HOST)}
            />
          ) : (
            <button
              type="button"
              className="sec-interests__start"
              aria-label={`Play ${track.title} by ${track.artist}`}
              onClick={() => { play(index); stageRef.current?.focus({ preventScroll: true }); }}
            >
              <span className="sec-interests__disc" aria-hidden="true" />
              <span className="sec-interests__arm" aria-hidden="true" />
              <span className="sec-interests__go" aria-hidden="true"><Icon name="play" size={30} /></span>
            </button>
          )}
        </div>
        <ul className="sec-interests__tracks">
          {TRACKS.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                className="sec-interests__track"
                aria-current={i === index ? 'true' : undefined}
                onClick={() => play(i)}
              >
                <span className="sec-interests__track-mark" aria-hidden="true">{i === index ? '♪' : i + 1}</span>
                <span className="sec-interests__track-title" lang={t.lang}>{t.title}</span>
                <span className="sec-interests__track-artist">{t.artist}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
