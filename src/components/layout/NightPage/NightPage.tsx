import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import Logo from '@/assets/chrome/logo.svg?react';
import homePill from '@/components/layout/MenuOverlay/home-pill.png';
import { SiteCredit, SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { boxStyle, u } from '@/lib/units';
import styles from './NightPage.module.css';

interface NightPageProps {
  /** Document title. */
  title: string;
  /** Hand-drawn heading, placed by the page (frame design px). */
  heading: ReactNode;
  /** Frame y (design px) of the card's top edge. */
  cardTop: number;
  /** Card height (design px). */
  cardHeight: number;
  /** Card colour. */
  card: 'paper' | 'white';
  children: ReactNode;
}

/**
 * Dark pages outside the portfolio (About, Designer & Developer): logo + Home pill,
 * a hand-drawn heading and one big card; children are placed in card-local design px.
 */
export function NightPage({ title, heading, cardTop, cardHeight, card, children }: NightPageProps) {
  useDocumentTitle(title);
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link
          to="/"
          className={styles.logo}
          style={boxStyle({ x: 74, y: 84, w: 292, h: 142 })}
          aria-label="deeeee. home"
        >
          <Logo width="100%" height="100%" />
        </Link>
        <Link to="/" className={styles.home} style={boxStyle({ x: 1199, y: 154, w: 160, h: 65 })}>
          <img src={homePill} alt="Home" width={169} height={69} />
        </Link>
      </header>
      <main className={styles.main} style={{ height: u(cardTop - 250 + cardHeight) }}>
        {heading}
        <section
          className={styles.card}
          data-card={card}
          style={boxStyle({ x: 81, y: cardTop - 250, w: 1275, h: cardHeight })}
        >
          {children}
        </section>
      </main>
      <div className={styles.footer}>
        <SiteFooter variant="page" />
        <SiteCredit />
      </div>
    </div>
  );
}
