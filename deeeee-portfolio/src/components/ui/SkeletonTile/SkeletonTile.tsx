import { u } from '@/lib/units';
import styles from './SkeletonTile.module.css';

/** Placeholder for upcoming projects: grey title bar + image block ("Coming soon"), gently shimmering. */
export function SkeletonTile({ width, height, radius = 30 }: { width: number; height: number; radius?: number }) {
  return (
    <div
      className={styles.tile}
      style={{ width: u(width), height: u(height), borderRadius: u(radius) }}
    >
      <span className={styles.title} />
      <span className={styles.subtitle} />
      <span className={styles.image}>
        <span className={styles.label}>Coming soon</span>
      </span>
    </div>
  );
}
