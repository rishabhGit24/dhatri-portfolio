import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';

import { useUi } from '@/app/providers/UiProvider';
import Logo from '@/assets/chrome/logo.svg?react';
import MailIcon from '@/assets/chrome/icon-mail.svg?react';
import MenuBubble from '@/assets/chrome/menu-bubble.svg?react';
import MusicIcon from '@/assets/chrome/icon-music.svg?react';
import PhoneIcon from '@/assets/chrome/icon-phone.svg?react';
import { HoverLabel } from '@/components/ui/HoverLabel/HoverLabel';
import { site } from '@/content/site';
import { useIsTouch } from '@/hooks/useMediaQuery';
import { boxStyle } from '@/lib/units';
import styles from './SiteHeader.module.css';

/** Header positions, straight from the Figma frames (design px). */
const POS = {
  logo: { x: 74, y: 84, w: 292, h: 142 },
  mail: { x: 811, y: 153, w: 86, h: 82 },
  phone: { x: 940, y: 153, w: 65, h: 81 },
  music: { x: 1052, y: 153, w: 74, h: 70 },
  menu: { x: 1143, y: 142, w: 221, h: 93 },
};

const LABEL_Y = 92; // below the icon row

interface SiteHeaderProps {
  /** Sticky on level 2/3 pages; static on the single-screen home page. */
  sticky?: boolean;
}

/** How long "ring me up" stays up after a click on desktop. */
const RING_LABEL_MS = 3000;

/** Desktop phone button: a click shows the label for 3 s, then it stays hidden until the pointer leaves. */
function useRingLabel() {
  const [state, setState] = useState<'idle' | 'shown' | 'quiet'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const show = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    window.clearTimeout(timer.current);
    setState('shown');
    timer.current = window.setTimeout(() => {
      setState('quiet');
      button.blur(); // otherwise :focus-within keeps the label up
    }, RING_LABEL_MS);
  }, []);
  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    setState('idle');
  }, []);
  return { state, show, reset };
}

export function SiteHeader({ sticky = true }: SiteHeaderProps) {
  const { setMenuOpen, setLogoHovered } = useUi();
  const isTouch = useIsTouch();
  const ring = useRingLabel();

  return (
    <header className={styles.header} data-sticky={sticky}>
      <Link
        to="/"
        className={styles.logo}
        style={boxStyle(POS.logo)}
        aria-label={`${site.brand} home`}
        onMouseEnter={() => setLogoHovered(true)}
        onMouseLeave={() => setLogoHovered(false)}
        onFocus={() => setLogoHovered(true)}
        onBlur={() => setLogoHovered(false)}
      >
        <Logo className={styles.fill} />
      </Link>

      <nav aria-label="Contact and menu">
        <a href={`mailto:${site.email}`} className={`label-host ${styles.icon}`} style={boxStyle(POS.mail)} aria-label="Mail me">
          <MailIcon className={styles.fill} />
          <HoverLabel text="Mail me" x={POS.mail.w / 2} y={LABEL_Y} align="center" rotate={-3} />
        </a>

        {isTouch ? (
          <a href={site.phoneHref} className={`label-host ${styles.icon}`} style={boxStyle(POS.phone)} aria-label={`Call ${site.phoneDisplay}`}>
            <PhoneIcon className={styles.fill} />
            <HoverLabel text="ring me up" x={POS.phone.w / 2} y={LABEL_Y} align="center" rotate={2} />
          </a>
        ) : (
          <button
            type="button"
            className={`label-host ${styles.icon}`}
            style={boxStyle(POS.phone)}
            aria-label="Ring me up"
            aria-pressed={ring.state === 'shown'}
            data-quiet={ring.state === 'quiet' || undefined}
            onClick={ring.show}
            onMouseLeave={ring.reset}
          >
            <PhoneIcon className={styles.fill} />
            <HoverLabel text="ring me up" x={POS.phone.w / 2} y={LABEL_Y} align="center" rotate={2} show={ring.state === 'shown'} />
          </button>
        )}

        <Link to="/music" className={`label-host ${styles.icon}`} style={boxStyle(POS.music)} aria-label="Fav tunes">
          <MusicIcon className={styles.fill} />
          <HoverLabel text="fav tunes" x={POS.music.w / 2} y={LABEL_Y} align="center" rotate={-2} />
        </Link>

        <button
          type="button"
          className={`${styles.menu} wiggle-target`}
          style={boxStyle(POS.menu)}
          onClick={() => setMenuOpen(true)}
          aria-haspopup="dialog"
        >
          <MenuBubble className={`${styles.fill} ${styles.bubble} wiggle-on-hover`} />
          <span className="sr-only">Menu</span>
        </button>
      </nav>
    </header>
  );
}
