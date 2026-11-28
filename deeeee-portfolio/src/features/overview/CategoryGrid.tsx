import { ProjectTile } from '@/components/ui/ProjectTile/ProjectTile';
import { SkeletonTile } from '@/components/ui/SkeletonTile/SkeletonTile';
import { projects } from '@/content/catalog';
import type { ProjectSlug } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import styles from './CategoryGrid.module.css';

/** Overview grid geometry (design px, card-local), measured from the Figma frames. */
const TILE = { w: 540, h: 408 };
const COLS = [82, 657];
const FIRST_ROW = 104;
const ROW_STEP = 460;

export interface GridItem {
  slug?: ProjectSlug; // undefined = "coming soon" skeleton
  image?: string;
  /** Hover sticker offset from the tile's top-left (design px). */
  label?: { dx: number; dy: number; rotate?: number; size?: number };
}

export function CategoryGrid({ items }: { items: GridItem[] }) {
  return (
    <ul className={styles.grid}>
      {items.map((item, i) => {
        const box = { x: COLS[i % 2], y: FIRST_ROW + Math.floor(i / 2) * ROW_STEP, w: TILE.w, h: TILE.h };
        if (!item.slug || !item.image) {
          return (
            <li key={`skeleton-${i}`} style={boxStyle(box)}>
              <SkeletonTile width={TILE.w} height={TILE.h} />
            </li>
          );
        }
        const project = projects[item.slug];
        return (
          <li key={item.slug} style={boxStyle(box)}>
            <ProjectTile
              to={project.path}
              image={item.image}
              alt={project.title}
              width={TILE.w}
              height={TILE.h}
              label={
                item.label && {
                  text: project.label,
                  x: item.label.dx,
                  y: item.label.dy,
                  rotate: item.label.rotate ?? -2,
                  size: item.label.size ?? 32,
                }
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
