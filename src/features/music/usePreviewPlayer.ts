import { useCallback, useEffect, useRef, useState } from 'react';

import { CLIP_SECONDS } from './playlist';

/** One shared <audio>: plays a 15 s clip of a preview, then fades out. Starting another song stops the current one. */
export function usePreviewPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number>(0);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(timer.current);
    audioRef.current?.pause();
    setPlayingId(null);
    setProgress(0);
  }, []);

  const play = useCallback(
    (id: number, url: string) => {
      if (!url) return;
      if (playingId === id) {
        stop();
        return;
      }
      cancelAnimationFrame(timer.current);
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.pause();
      audio.src = url;
      audio.currentTime = 0;
      audio.volume = 1;
      setPlayingId(id);
      setProgress(0);
      audio.play().catch(() => stop());
      const tick = () => {
        const t = audio.currentTime;
        setProgress(Math.min(1, t / CLIP_SECONDS));
        if (t >= CLIP_SECONDS - 1) audio.volume = Math.max(0, CLIP_SECONDS - t); // last second fades out
        if (t >= CLIP_SECONDS || audio.ended) {
          stop();
          return;
        }
        timer.current = requestAnimationFrame(tick);
      };
      timer.current = requestAnimationFrame(tick);
    },
    [playingId, stop],
  );

  useEffect(() => stop, [stop]);

  return { playingId, progress, play, stop };
}
