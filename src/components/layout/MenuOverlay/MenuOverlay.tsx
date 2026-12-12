import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';

import { useUi } from '@/app/providers/UiProvider';
import Logo from '@/assets/chrome/logo.svg?react';
import { CloseBoxIcon } from '@/components/ui/HandIcons/HandIcons';
import { categories, categoryOrder } from '@/content/catalog';
import { boxStyle, u } from '@/lib/units';
import { SiteCredit, SiteFooter } from '../SiteFooter/SiteFooter';
import homePill from './home-pill.png';
import { lettering, type Lettering } from './lettering';
import { menuWords } from './menuWords';
import styles from './MenuOverlay.module.css';

type Word = keyof typeof lettering;

interface Item {
  label: string;
  to: string;
  /** Path prefix that marks the item as "where you came from". */
  match: string;
  /** Hand lettering for the item; Home is drawn as a pill instead. */
  word?: Word;
}

const work: Item[] = categoryOrder.map((id) => ({
  label: categories[id].title,
  to: categories[id].path,
  match: categories[id].path,
  word: id,
}));

/** The Home pill (169x69 source) sits between "Work" and the list when you're not on the home page. */
const HOME_PILL = { x: 89, y: 527, w: 232, h: 95 };
/** With the Home pill shown, the lists move down (design px), as in the updated menu design. */
const LIST_SHIFT = { left: 204, right: 95 };
/** Without it, the right column moves up one row: the design's "contact" (removed) sat above About me. */
const RIGHT_SHIFT_HOME = -123;

/** The design's hand lettering for one word, placed at its spot on the menu frame. */
function Word({ word }: { word: Word }) {
  const l: Lettering = lettering[word];
  return (
    <svg viewBox={`0 0 ${l.w} ${l.h}`} width={u(l.w)} height={u(l.h)} aria-hidden="true">
      <path d={l.d} fill="currentColor" />
    </svg>
  );
}

const place = (word: Word, dy = 0) => {
  const l = lettering[word];
  return boxStyle({ x: l.x, y: l.y + dy, w: l.w, h: l.h }, { ['--base' as string]: u(l.base) });
};

/** "Design & Dev" (its own lettering): next row under Music, same left edge and row spacing as About to Music. */
const DD = { x: 876, y: 890 - menuWords.designDev.base, w: menuWords.designDev.w, h: menuWords.designDev.h };

function DesignDev() {
  const word = menuWords.designDev;
  return (
    <svg viewBox={`0 0 ${word.w} ${word.h}`} width={u(word.w)} height={u(word.h)} aria-hidden="true" overflow="visible">
      {/* a touch of stroke brings its pen up to the weight of the other menu words */}
      <path d={word.d} fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

const Underline = () => (
  <svg className={styles.underline} viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true">
    <path
      d="M3 10.6c19-1.9 41-3.3 63-3.5 26-.2 49 1.7 75 1.3 19-.3 37-1.5 56-2.9"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

/** Full-screen menu. Lists Home only when you are not already home; underlines where you came from. */
export function MenuOverlay() {
  const { menuOpen, setMenuOpen } = useUi();
  const { pathname } = useLocation();
  const closeRef = useRef<HTMLButtonElement>(null);
  const onHome = pathname === '/';

  // Close on route change (not on first mount, so `?menu=open` works).
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname !== firstPath.current) setMenuOpen(false);
    firstPath.current = pathname;
  }, [pathname, setMenuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [menuOpen, setMenuOpen]);

  if (!menuOpen) return null;

  const items: Item[] = onHome ? work : [{ label: 'Home', to: '/', match: '/' }, ...work];
  const leftShift = onHome ? 0 : LIST_SHIFT.left;
  const rightShift = onHome ? RIGHT_SHIFT_HOME : LIST_SHIFT.right;
  const isCurrent = (item: Item) =>
    item.match === '/' ? pathname === '/' : pathname === item.match || pathname.startsWith(`${item.match}/`);
  const musicCurrent = pathname.startsWith('/music');
  const aboutCurrent = pathname.startsWith('/about');
  const ddCurrent = pathname.startsWith('/designer-developer');

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Menu">
      <div className={styles.canvas}>
        <Link to="/" className={styles.logo} style={boxStyle({ x: 74, y: 84, w: 292, h: 142 })} aria-label="deeeee. home">
          <Logo width="100%" height="100%" />
        </Link>
        <button
          ref={closeRef}
          type="button"
          className={styles.close}
          style={boxStyle({ x: 1296, y: 150, w: 64, h: 64 })}
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <CloseBoxIcon width="100%" height="100%" />
        </button>

        <nav aria-label="Site">
          <p className={styles.kicker} style={place('work')}>
            <span className="sr-only">Work</span>
            <Word word="work" />
          </p>
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.to}>
                {item.word ? (
                  <Link
                    to={item.to}
                    className={styles.link}
                    style={place(item.word, leftShift)}
                    aria-current={isCurrent(item) ? 'page' : undefined}
                  >
                    <span className="sr-only">{item.label}</span>
                    <Word word={item.word} />
                    {isCurrent(item) && <Underline />}
                  </Link>
                ) : (
                  <Link to={item.to} className={`${styles.link} ${styles.pill}`} style={boxStyle(HOME_PILL)}>
                    <img src={homePill} alt={item.label} width={169} height={69} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <ul className={styles.list}>
            <li>
              <Link
                to="/about"
                className={styles.link}
                style={place('about', rightShift)}
                aria-current={aboutCurrent ? 'page' : undefined}
              >
                <span className="sr-only">About me</span>
                <Word word="about" />
                {aboutCurrent && <Underline />}
              </Link>
            </li>
            <li>
              <Link
                to="/music"
                className={styles.link}
                style={place('music', rightShift)}
                aria-current={musicCurrent ? 'page' : undefined}
              >
                <span className="sr-only">Music</span>
                <Word word="music" />
                {musicCurrent && <Underline />}
              </Link>
            </li>
            <li>
              <Link
                to="/designer-developer"
                className={styles.link}
                style={boxStyle({ ...DD, y: DD.y + rightShift }, { ['--base' as string]: u(menuWords.designDev.base) })}
                aria-current={ddCurrent ? 'page' : undefined}
              >
                <span className="sr-only">Design &amp; Dev</span>
                <DesignDev />
                {ddCurrent && <Underline />}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className={styles.footer}>
        <SiteFooter variant="page" />
        <SiteCredit />
      </div>
    </div>,
    document.body,
  );
}
