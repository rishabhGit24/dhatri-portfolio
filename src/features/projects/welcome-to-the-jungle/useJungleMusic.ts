import { useEffect } from 'react';

import { soundContext, unlockSound } from '@/lib/sound';
import { jungleTrack, loadPreview } from './music';

/** Seconds on the page before the music comes in. */
const DELAY = 10;
const FADE_IN = 3;
/** The preview is exactly 30 s, so the fade-out is its last seconds. */
const FADE_OUT = 4;
/** Leaving the page mid-song. */
const LEAVE_FADE = 0.6;
/** Background level (1 = as loud as the recording). */
const VOLUME = 0.7;

const GESTURES = ['click', 'touchend', 'keydown'] as const;

/**
 * Plays the song once per visit: fades in after DELAY and out at the end of the preview.
 * If the browser is still blocking sound by then (page opened directly, nothing clicked yet),
 * it starts on the first click, tap or key press. Pauses while the tab is hidden.
 */
export function useJungleMusic() {
  useEffect(() => {
    const ctx = soundContext();
    const abort = new AbortController();
    let buffer: AudioBuffer | null = null;
    let due = false;
    let playing: { source: AudioBufferSourceNode; gain: GainNode } | null = null;

    const startIfReady = () => {
      if (playing || !due || !buffer || document.hidden || ctx.state !== 'running') return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      const start = ctx.currentTime;
      const end = start + buffer.duration;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(VOLUME, start + FADE_IN);
      gain.gain.setValueAtTime(VOLUME, end - FADE_OUT);
      gain.gain.linearRampToValueAtTime(0, end);
      source.buffer = buffer;
      source.connect(gain).connect(ctx.destination);
      source.start(start);
      playing = { source, gain };
    };

    const onVisibility = () => {
      if (document.hidden) ctx.suspend().catch(() => undefined);
      else unlockSound(); // startIfReady follows from the state change
    };

    ctx.addEventListener('statechange', startIfReady);
    document.addEventListener('visibilitychange', onVisibility);
    GESTURES.forEach((type) => document.addEventListener(type, unlockSound));
    unlockSound(); // enough on its own when the visitor clicked their way here

    const timer = window.setTimeout(() => {
      due = true;
      startIfReady();
    }, DELAY * 1000);

    loadPreview(jungleTrack, abort.signal)
      .then((bytes) => ctx.decodeAudioData(bytes))
      .then((decoded) => {
        buffer = decoded;
        startIfReady();
      })
      .catch(() => undefined); // no music, the page is fine without it

    return () => {
      abort.abort();
      due = false;
      window.clearTimeout(timer);
      ctx.removeEventListener('statechange', startIfReady);
      document.removeEventListener('visibilitychange', onVisibility);
      GESTURES.forEach((type) => document.removeEventListener(type, unlockSound));
      if (playing) {
        const now = ctx.currentTime;
        const level = playing.gain.gain.value;
        playing.gain.gain.cancelScheduledValues(now);
        playing.gain.gain.setValueAtTime(level, now);
        playing.gain.gain.linearRampToValueAtTime(0, now + LEAVE_FADE);
        playing.source.stop(now + LEAVE_FADE);
      }
    };
  }, []);
}
