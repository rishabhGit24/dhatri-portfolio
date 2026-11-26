import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';

import { useUi } from '@/app/providers/UiProvider';
import Logo from '@/assets/chrome/logo.svg?react';
import { CloseBoxIcon } from '@/components/ui/HandIcons/HandIcons';
import { categories, categoryOrder } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import { SiteCredit, SiteFooter } from '../SiteFooter/SiteFooter';
import styles from './MenuOverlay.module.css';

interface Item {
  label: string;
  to: string;
  /** Path prefix that marks the item as "where you came from". */
  match: string;
}

const work: Item[] = categoryOrder.map((id) => ({
  label: categories[id].title,
  to: categories[id].path,
  match: categories[id].path,
}));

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
  const isCurrent = (item: Item) =>
    item.match === '/' ? pathname === '/' : pathname === item.match || pathname.startsWith(`${item.match}/`);
  const musicCurrent = pathname.startsWith('/music');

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

        <nav className={styles.columns} aria-label="Site">
          <div className={styles.column}>
            <p className={styles.kicker}>Work</p>
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={styles.link} aria-current={isCurrent(item) ? 'page' : undefined}>
                    {item.label}
                    {isCurrent(item) && <Underline />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.column}>
            <p className={styles.kicker} aria-hidden="true">
              &nbsp;
            </p>
            <ul className={styles.list}>
              <li>
                <a href="#" className={styles.link}>
                  About me
                </a>
              </li>
              <li>
                <Link to="/music" className={styles.link} aria-current={musicCurrent ? 'page' : undefined}>
                  Music
                  {musicCurrent && <Underline />}
                </Link>
              </li>
            </ul>
          </div>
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
