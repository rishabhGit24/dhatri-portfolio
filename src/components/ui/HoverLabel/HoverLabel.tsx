import type { CSSProperties } from 'react';

import { u } from '@/lib/units';
import styles from './HoverLabel.module.css';

export interface HoverLabelProps {
  text: string;
  /** Position relative to the nearest `.label-host` (design px). */
  x?: number;
  y?: number;
  /** Anchor point of the label: 'center' centres it on x. */
  align?: 'start' | 'center' | 'end';
  rotate?: number;
  /** Font size in design px. */
  size?: number;
  /** Force the label visible (e.g. tapped on touch, pinned after click). */
  show?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * The black "sticker" label used for every hover text on the site.
 * Hidden until its `.label-host` ancestor is hovered / focused, then fades in.
 */
export function HoverLabel({
  text,
  x,
  y,
  align = 'start',
  rotate = -2,
  size = 26,
  show,
  className,
  style,
}: HoverLabelProps) {
  const shift = align === 'center' ? '-50%' : align === 'end' ? '-100%' : '0';
  return (
    <span
      aria-hidden="true"
      data-show={show ? 'true' : undefined}
      className={[styles.label, className].filter(Boolean).join(' ')}
      style={{
        left: x !== undefined ? u(x) : undefined,
        top: y !== undefined ? u(y) : undefined,
        fontSize: u(size),
        transform: `translateX(${shift}) rotate(${rotate}deg)`,
        ...style,
      }}
    >
      {text}
    </span>
  );
}
