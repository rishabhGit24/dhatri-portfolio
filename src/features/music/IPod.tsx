import type { CSSProperties } from 'react';

import { wobblyRect } from '@/lib/wobble';
import type { Song } from './playlist';
import wheelArt from './wheel.png';
import styles from './NowPlayingPage.module.css';

const W = 425;
const H = 730;
const WHEEL = { cx: 212, cy: 565, r: 112 };
/** The design's hand-drawn click wheel (316x298 px, centre button removed), scaled so its button spot sits on WHEEL. */
const WHEEL_ART = { w: 244, h: 230, x: 212 - 151.8 * (244 / 316), y: 565 - 145.5 * (244 / 316) };
/** The design's centre button and play triangle, traced (80x80 box). */
const BLOB = 'M48.1 74.5C46.1 74.7 44.9 74.7 43.1 74.6C41.2 74.5 39.6 74.4 37.3 73.9C35 73.4 31.7 72.5 29.3 71.7C26.9 70.8 24.8 69.8 22.7 68.8C20.7 67.7 18.8 66.6 16.9 65.3C15.1 63.9 12.9 62.1 11.4 60.7C9.9 59.3 9.2 58.8 8 57.1C6.8 55.4 5.2 52.8 4.2 50.5C3.3 48.2 2.7 45.3 2.3 43.3C1.9 41.2 2 39.9 2 38.2C2 36.5 1.9 35.4 2.3 33.1C2.6 30.8 3.6 26.7 4.3 24.4C5 22.1 5.6 21 6.5 19.3C7.4 17.7 8.4 16.1 9.7 14.6C10.9 13.1 12.5 11.6 14 10.3C15.6 9.1 17.4 8.1 19.1 7.4C20.8 6.7 21.4 6.3 24.2 6C27 5.6 32.9 5.4 35.8 5.4C38.7 5.4 39.7 5.7 41.6 6.1C43.5 6.5 45.1 6.8 47.4 7.5C49.7 8.3 52.1 9.1 55.4 10.4C58.7 11.7 64.5 14.3 67 15.6C69.5 16.8 69.5 17.1 70.5 17.9C71.4 18.6 72 19 72.9 20.1C73.8 21.1 75 22.7 75.8 24.4C76.6 26.1 77.1 28.3 77.5 30.2C77.9 32.1 77.9 34.2 78 36C78.1 37.8 78 39.2 77.9 41.1C77.8 43 77.5 45.9 77.3 47.6C77.1 49.3 77 49.9 76.6 51.3C76.3 52.6 75.7 54.3 75.2 55.6C74.7 56.9 74.4 57.8 73.5 59.2C72.7 60.7 70.9 63.1 69.9 64.3C68.9 65.5 68.8 65.6 67.7 66.5C66.6 67.4 64.7 68.8 63.4 69.7C62.1 70.5 61.1 71 59.7 71.6C58.4 72.2 57.3 72.8 55.4 73.2C53.5 73.7 50.2 74.3 48.1 74.5Z';
const TRIANGLE = 'M35.8 48.5C34.6 49.1 34.7 48.7 34.4 48.7C34 48.7 34 48.8 33.8 48.4C33.6 47.9 33.2 49.1 33.1 46.2C33.1 43.3 33.4 33.8 33.5 30.9C33.6 28 33.7 29.3 33.9 28.8C34.2 28.2 34.5 27.7 35.1 27.7C35.6 27.6 36.5 28.1 37.3 28.5C38 28.9 38.4 29.3 39.4 30.2C40.3 31.1 41.7 32.6 43.1 33.8C44.6 35.1 47.1 37 48.1 37.8C49.1 38.7 49 38.6 49.2 38.9C49.3 39.2 49.4 39.2 49.3 39.6C49.1 40.1 49.4 40.7 48.1 41.5C46.9 42.4 43.7 43.5 41.6 44.6C39.6 45.8 37 47.8 35.8 48.5Z';

interface IPodProps {
  song: Song;
  seed: number;
  playing: boolean;
  progress: number;
  onPlay: () => void;
}

/** Hand-drawn iPod: album art, title/artist, click wheel. The centre button plays a 15 s clip. */
export function IPod({ song, seed, playing, progress, onPlay }: IPodProps) {
  const ring = 2 * Math.PI * (WHEEL.r + 20);
  return (
    <article className={styles.ipod} style={{ '--body': song.body } as CSSProperties}>
      <svg className={styles.ipodBody} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path d={wobblyRect(W, H, seed, 1.8)} fill="var(--body)" stroke="#231f20" strokeWidth="5" strokeLinejoin="round" />
        <circle cx={W / 2} cy={20} r={6.5} fill="#fff" stroke="#231f20" strokeWidth="3" />
      </svg>

      <div className={styles.cover}>
        <img src={song.artworkUrl} alt={`${song.title} album cover`} loading="lazy" />
        <svg viewBox="0 0 330 290" preserveAspectRatio="none" aria-hidden="true">
          <path d={wobblyRect(330, 290, seed + 7, 2.2, 3)} fill="none" stroke="#231f20" strokeWidth="5" />
        </svg>
      </div>

      <h2 className={styles.title}>{song.title}</h2>
      <p className={styles.artist} style={{ color: song.artistColor }}>
        {song.artist}
      </p>

      <svg className={styles.wheel} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <image href={wheelArt} x={WHEEL_ART.x} y={WHEEL_ART.y} width={WHEEL_ART.w} height={WHEEL_ART.h} />
        {playing && (
          <circle
            cx={WHEEL.cx}
            cy={WHEEL.cy}
            r={WHEEL.r + 20}
            className={styles.progress}
            strokeDasharray={ring}
            strokeDashoffset={ring * (1 - progress)}
            transform={`rotate(-90 ${WHEEL.cx} ${WHEEL.cy})`}
          />
        )}
      </svg>

      <button
        type="button"
        className={`${styles.play} wiggle-target`}
        onClick={onPlay}
        aria-pressed={playing}
        aria-label={playing ? `Stop ${song.title}` : `Play 15 seconds of ${song.title} by ${song.artist}`}
        disabled={!song.previewUrl}
      >
        <svg viewBox="0 0 80 80" className="wiggle-on-hover" aria-hidden="true">
          <path d={BLOB} fill="#000" />
          {playing ? (
            <g fill="#fff">
              <rect x="30" y="28" width="7" height="24" rx="2.5" />
              <rect x="43" y="28" width="7" height="24" rx="2.5" />
            </g>
          ) : (
            <path className={styles.playIcon} d={TRIANGLE} fill="#fff" />
          )}
        </svg>
      </button>
    </article>
  );
}
