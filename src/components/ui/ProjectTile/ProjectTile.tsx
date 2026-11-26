import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import { u } from '@/lib/units';
import { HoverLabel } from '../HoverLabel/HoverLabel';
import type { HoverLabelProps } from '../HoverLabel/HoverLabel';
import styles from './ProjectTile.module.css';

export interface ProjectTileProps {
  to: string;
  image: string;
  alt: string;
  /** Design size of the image in px. */
  width: number;
  height: number;
  radius?: number;
  /** Hover sticker, positioned relative to the tile (design px). */
  label?: Omit<HoverLabelProps, 'show'>;
  /** Grey-out the image while hovered (as in the Figma hover frames). */
  dimOnHover?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
  style?: CSSProperties;
}

/** Clickable project image: raises on hover (shared `lift`), dims slightly and shows its label. */
export function ProjectTile({
  to,
  image,
  alt,
  width,
  height,
  radius = 30,
  label,
  dimOnHover = true,
  fit = 'cover',
  className,
  style,
}: ProjectTileProps) {
  return (
    <Link
      to={to}
      className={['label-host', styles.tile, className].filter(Boolean).join(' ')}
      style={{ width: u(width), height: u(height), ...style }}
      aria-label={label?.text ?? alt}
    >
      <span className={`${styles.frame} lift-on-hover`} style={{ borderRadius: u(radius) }}>
        <img className={styles.image} src={image} alt={alt} style={{ objectFit: fit }} draggable={false} />
        {dimOnHover && <span className={styles.dim} />}
      </span>
      {label && <HoverLabel {...label} />}
    </Link>
  );
}
