import type { ReactNode } from 'react';

import { Card } from '@/components/ui/Card/Card';
import { BackLink } from '@/components/ui/BackLink/BackLink';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { u } from '@/lib/units';
import { SiteCredit, SiteFooter } from '../SiteFooter/SiteFooter';
import { SiteHeader } from '../SiteHeader/SiteHeader';
import styles from './PageShell.module.css';

interface OverviewLayoutProps {
  /** Page heading (hand lettered). */
  title: string;
  /** Optional back link for nested overviews (e.g. Dahl, slightly damp). */
  back?: { to: string; label: string };
  /** Inner card height in design px. */
  cardHeight?: number;
  children: ReactNode;
}

/** Level 2: sticky header, hand-lettered heading, one card with sticky footer controls. */
export function OverviewLayout({ title, back, cardHeight, children }: OverviewLayoutProps) {
  useDocumentTitle(title);
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        {back && <BackLink to={back.to} label={back.label} />}
        <h1 className={styles.heading} data-nested={Boolean(back)}>
          {title}
        </h1>
        <Card className={styles.overviewCard}>
          <div className={styles.overviewBody} style={{ minHeight: cardHeight ? u(cardHeight - 100) : undefined }}>
            {children}
          </div>
          <SiteFooter variant="card-sticky" />
        </Card>
      </main>
      <SiteCredit />
    </div>
  );
}

interface ProjectLayoutProps {
  /** Document title. */
  title: string;
  back: { to: string; label: string };
  children: ReactNode;
}

/** Level 3: sticky header, back arrow + parent sub-heading; page supplies its own body. */
export function ProjectLayout({ title, back, children }: ProjectLayoutProps) {
  useDocumentTitle(title);
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <BackLink to={back.to} label={back.label} />
        {children}
      </main>
      <SiteCredit />
    </div>
  );
}

/** Design y where the back-link row ends; card offsets are measured from the frame top. */
const BACK_ROW_BOTTOM = 430;

interface ProjectCardProps {
  /** Frame y (design px) of the card's outer top edge, as in Figma. */
  top?: number;
  /** Inner content height in design px (excluding the footer row). */
  height?: number;
  children: ReactNode;
  className?: string;
}

/** The level-3 white card. The footer controls sit at its very end (not sticky). */
export function ProjectCard({ top = 538, height, children, className }: ProjectCardProps) {
  return (
    <Card
      className={[styles.projectCard, className].filter(Boolean).join(' ')}
      style={{ marginTop: u(top - BACK_ROW_BOTTOM) }}
    >
      <div className={styles.projectBody} style={{ height: height !== undefined ? u(height) : undefined }}>
        {children}
      </div>
      <SiteFooter variant="card-end" />
    </Card>
  );
}
