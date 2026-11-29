/**
 * Building blocks for the PNG-sourced experimental series (Dahl, Me twice, Feed the fins).
 * Their Figma frames use a slightly narrower card (outer 80..1358, inner 1267 wide) than the
 * vector frames, so they compose the shared Card/SiteFooter directly instead of ProjectCard.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Artboard } from '@/components/artboard/Artboard';
import { ImageButtons } from '@/components/artboard/ArtLayers';
import type { ArtImage, ArtSlice } from '@/components/artboard/types';
import { ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { Card } from '@/components/ui/Card/Card';
import type { Box } from '@/lib/units';
import { boxStyle, u } from '@/lib/units';
import styles from './series.module.css';

/** Frame y where <main> starts (header 250 + the back row's collapsed 80px margin). */
export const MAIN_TOP = 330;
/** Frame y where the back-link row ends. */
const BACK_ROW_BOTTOM = 430;
const CARD_INNER_WIDTH = 1267;

interface SeriesCardProps {
  /** Frame y of the card's outer top edge. */
  top?: number;
  /** Content height (design px) above the footer row. */
  height: number;
  children: ReactNode;
}

export function SeriesCard({ top = 538, height, children }: SeriesCardProps) {
  return (
    <Card width={CARD_INNER_WIDTH + 12} inset style={{ marginTop: u(top - BACK_ROW_BOTTOM) }}>
      <div className={styles.body} style={{ height: u(height) }}>
        {children}
      </div>
      <SiteFooter variant="card-end" />
    </Card>
  );
}

/** Hand-lettered heading that sits on the page background; recoloured per theme. */
export function BackgroundHeading({ mask, box, label }: { mask: string; box: Box; label: string }) {
  return (
    <h1
      className={styles.heading}
      style={boxStyle({ ...box, y: box.y - MAIN_TOP }, { maskImage: `url(${mask})`, WebkitMaskImage: `url(${mask})` } as CSSProperties)}
    >
      <span className="sr-only">{label}</span>
    </h1>
  );
}

interface SeriesTileProps {
  to: string;
  image: string;
  alt: string;
  /** Card-local box (design px). */
  box: Box;
  radius?: number;
}

/** Overview tile: shared lift pop-up + the 62% darkening of the Figma hover frames. */
export function SeriesTile({ to, image, alt, box, radius = 0 }: SeriesTileProps) {
  return (
    <Link to={to} className={styles.tile} style={boxStyle(box)} aria-label={alt}>
      <span className={`${styles.frame} lift-on-hover`} style={{ borderRadius: u(radius) }}>
        <img className={styles.image} src={image} alt="" decoding="async" />
        <span className={styles.shade} />
      </span>
    </Link>
  );
}

interface SeriesDetailProps {
  title: string;
  back: { to: string; label: string };
  manifest: { size: { width: number; height: number }; slices: ArtSlice[]; images: Record<string, ArtImage> };
  /** Screen-reader text for copy that is baked into the slices. */
  description?: ReactNode;
  /** Page-background art above the card (e.g. a heading). */
  beforeCard?: ReactNode;
  /** Visible overlays on the artboard, card-local design px (e.g. copy the frame export lacks). */
  children?: ReactNode;
}

/** A single artwork page: slices from the frame + the artwork opening in the lightbox. */
export function SeriesDetail({ title, back, manifest, description, beforeCard, children }: SeriesDetailProps) {
  return (
    <ProjectLayout title={title} back={back}>
      {beforeCard}
      <SeriesCard height={manifest.size.height}>
        <Artboard size={manifest.size} slices={manifest.slices} description={description}>
          <ImageButtons images={manifest.images} />
          {children}
        </Artboard>
      </SeriesCard>
    </ProjectLayout>
  );
}
