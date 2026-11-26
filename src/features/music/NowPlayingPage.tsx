import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Logo from '@/assets/chrome/logo.svg?react';
import MusicIcon from '@/assets/chrome/icon-music.svg?react';
import { SiteCredit, SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { boxStyle } from '@/lib/units';
import { IPod } from './IPod';
import { playlist, refreshPlaylist } from './playlist';
import { usePreviewPlayer } from './usePreviewPlayer';
import styles from './NowPlayingPage.module.css';

/** "Now playing" — dark page like the menu, iPods on a cream card (design frame 1440x3538). */
export function NowPlayingPage() {
  useDocumentTitle('Now playing');
  const [songs, setSongs] = useState(playlist);
  const { playingId, progress, play } = usePreviewPlayer();

  useEffect(() => {
    const ctrl = new AbortController();
    refreshPlaylist(playlist, ctrl.signal)
      .then(setSongs)
      .catch(() => undefined);
    return () => ctrl.abort();
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo} style={boxStyle({ x: 74, y: 84, w: 292, h: 142 })} aria-label="deeeee. home">
          <Logo width="100%" height="100%" />
        </Link>
        <Link to="/" className={styles.home} style={boxStyle({ x: 1222, y: 128, w: 150, h: 58 })}>
          Home
        </Link>
      </header>
      <main>
        <h1 className={styles.heading}>
          <MusicIcon className={styles.headingIcon} aria-hidden="true" />
          Now playing
        </h1>
        <section className={styles.card} aria-label="Playlist">
          <ul className={styles.grid}>
            {songs.map((song, i) => (
              <li key={song.trackId}>
                <IPod
                  song={song}
                  seed={i * 17 + 5}
                  playing={playingId === song.trackId}
                  progress={playingId === song.trackId ? progress : 0}
                  onPlay={() => play(song.trackId, song.previewUrl)}
                />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter variant="page" />
      <SiteCredit />
    </div>
  );
}
