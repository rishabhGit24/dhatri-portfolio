import { Link } from 'react-router-dom';

import BackBubble from '@/assets/chrome/back-bubble.svg?react';
import styles from './BackLink.module.css';

interface BackLinkProps {
  to: string;
  /** Name of the parent (level-2) page, shown next to the arrow. */
  label: string;
}

/** Hand-drawn back arrow + the sub-heading of the page it returns to. */
export function BackLink({ to, label }: BackLinkProps) {
  return (
    <div className={styles.row}>
      <Link to={to} className={`${styles.button} wiggle-target`} aria-label={`Back to ${label}`}>
        <BackBubble className={`${styles.bubble} wiggle-on-hover`} />
      </Link>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
