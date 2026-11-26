import type { CSSProperties, ReactNode } from 'react';

import { u } from '@/lib/units';
import styles from './Card.module.css';

interface CardProps {
  children: ReactNode;
  /** Outer width in design px; the 6px outline is drawn inside it (as in Figma). */
  width?: number;
  /** Outer height in design px (optional; usually content-driven). */
  height?: number;
  /** Pad the content by the border width (for content cut from inside the outline). */
  inset?: boolean;
  background?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * The white rounded panel with the thick black outline that frames every page.
 * The outline is an overlay, so artwork exported with the outline baked in lines up exactly.
 */
export function Card({ children, width = 1279, height, inset = false, background, className, style }: CardProps) {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(' ')}
      data-inset={inset || undefined}
      style={{ width: u(width), height: height !== undefined ? u(height) : undefined, background, ...style }}
    >
      {children}
    </div>
  );
}
