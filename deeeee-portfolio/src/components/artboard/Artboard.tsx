import type { ReactNode } from 'react';

import { u } from '@/lib/units';
import styles from './Artboard.module.css';
import type { ArtSlice } from './types';

interface ArtboardProps {
  size: { width: number; height: number };
  slices: ArtSlice[];
  /** Accessible text version of the artwork (headings, copy). */
  description?: ReactNode;
  /** Interactive overlays, positioned in card-local design px. */
  children?: ReactNode;
}

/**
 * Renders a design frame region as stacked high-res slices (lazy loaded) with
 * interactive layers on top. Slices come from the Figma export pipeline.
 */
export function Artboard({ size, slices, description, children }: ArtboardProps) {
  return (
    <div className={styles.board} style={{ width: u(size.width), height: u(size.height) }}>
      {slices.map((s, i) => (
        <img
          key={s.src}
          className={styles.slice}
          src={s.src}
          alt=""
          style={{ top: u(s.y), height: u(s.h) }}
          loading={i < 2 ? 'eager' : 'lazy'}
          draggable={false}
        />
      ))}
      {description && <div className="sr-only">{description}</div>}
      {children}
    </div>
  );
}
