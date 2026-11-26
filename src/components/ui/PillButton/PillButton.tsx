import type { AnchorHTMLAttributes, ReactNode } from 'react';

import styles from './PillButton.module.css';

/** Black hand-drawn pill (as "Take it home" in the design) — used for downloads/links. */
export function PillLink({ children, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode }) {
  return (
    <a className={[styles.pill, 'wiggle-target', className].filter(Boolean).join(' ')} {...rest}>
      <span className={styles.text}>{children}</span>
    </a>
  );
}
