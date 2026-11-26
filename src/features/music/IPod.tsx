import type { CSSProperties } from 'react';

import { wobblyCircle, wobblyRect } from '@/lib/wobble';
import type { Song } from './playlist';
import styles from './NowPlayingPage.module.css';

const W = 425;
const H = 730;
const WHEEL = { cx: 212, cy: 565, r: 112 };
const BUTTON_R = 40;

interface IPodProps {
  song: Song;
  seed: number;
  playing: boolean;
  progress: number;
  onPlay: () => void;
}

/** Hand-drawn iPod: album art, title/artist, click wheel. The centre button plays a 15 s clip. */
export function IPod({ song, seed, playing, progress, onPlay }: IPodProps) {
  const ring = 2 * Math.PI * (WHEEL.r + 10);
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
        <path d={wobblyCircle(WHEEL.cx, WHEEL.cy, WHEEL.r, seed + 3, 3.5)} fill="#fff" stroke="#231f20" strokeWidth="5" />
        <text x={WHEEL.cx} y={WHEEL.cy - 70} className={styles.wheelText}>
          MENU
        </text>
        <text x={WHEEL.cx - 80} y={WHEEL.cy + 6} className={styles.wheelGlyph}>
          ⏮
        </text>
        <text x={WHEEL.cx + 80} y={WHEEL.cy + 6} className={styles.wheelGlyph}>
          ⏭
        </text>
        <text x={WHEEL.cx} y={WHEEL.cy + 86} className={styles.wheelGlyph}>
          ⏯
        </text>
        {playing && (
          <circle
            cx={WHEEL.cx}
            cy={WHEEL.cy}
            r={WHEEL.r + 10}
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
          <path d={wobblyCircle(40, 40, BUTTON_R - 2, seed + 11, 2.5)} fill="#000" />
          {playing ? (
            <g fill="#fff">
              <rect x="29" y="27" width="7" height="26" rx="2" />
              <rect x="44" y="27" width="7" height="26" rx="2" />
            </g>
          ) : (
            <path className={styles.playIcon} d="M33 26.5c6.5 4 12.6 8.4 18.6 13.4-5.9 4.6-12 9.2-18.4 13.4-.6-8.9-.7-17.9-.2-26.8Z" fill="#fff" />
          )}
        </svg>
      </button>
    </article>
  );
}
