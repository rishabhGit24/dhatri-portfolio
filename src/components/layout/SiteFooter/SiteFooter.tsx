import { site } from '@/content/site';
import { CursorToggle } from './CursorToggle';
import styles from './SiteFooter.module.css';
import { ThemePicker } from './ThemePicker';

interface SiteFooterProps {
  /**
   * card-sticky: tab inside the card, pinned to the viewport bottom (level 2)
   * card-end:    tab inside the card, at the very end of the page (level 3)
   * page:        no tab, sits on the page background (home, menu, music)
   */
  variant: 'card-sticky' | 'card-end' | 'page';
}

export function SiteFooter({ variant }: SiteFooterProps) {
  return (
    <footer className={styles.footer} data-variant={variant}>
      <div className={styles.tab}>
        <ThemePicker />
        <CursorToggle />
      </div>
    </footer>
  );
}

/** "Deeeee 2026": its own centred line under the footer controls, on the page background. */
export function SiteCredit({ className }: { className?: string }) {
  return <p className={[styles.credit, className].filter(Boolean).join(' ')}>{site.footerCredit}</p>;
}
