import { useEffect } from 'react';

import dahl from '@/assets/thumbs/dahl.jpg';
import dettol from '@/assets/thumbs/dettol.jpg';
import feedTheFins from '@/assets/thumbs/feed-the-fins.jpg';
import leap from '@/assets/thumbs/leap.jpg';
import meTwice from '@/assets/thumbs/me-twice.jpg';
import mementoMori from '@/assets/thumbs/memento-mori.jpg';
import oasis from '@/assets/thumbs/oasis.jpg';
import people from '@/assets/thumbs/people.jpg';
import scalebridge from '@/assets/thumbs/scalebridge.jpg';
import tanishq from '@/assets/thumbs/tanishq.jpg';
import jungle from '@/assets/thumbs/welcome-to-the-jungle.jpg';
import { OverviewLayout } from '@/components/layout/PageShell/PageShell';
import { categories, projects } from '@/content/catalog';
import type { CategoryId } from '@/content/catalog';
import { unlockSound } from '@/lib/sound';
import { CategoryGrid } from './CategoryGrid';
import type { GridItem } from './CategoryGrid';

/** Level-2 contents. Items without a slug render as "coming soon" skeletons. */
const grids: Record<CategoryId, GridItem[]> = {
  branding: [
    { slug: 'oasis', image: oasis, label: { dx: 249, dy: -29, rotate: -3, size: 30 } },
    { slug: 'scalebridge', image: scalebridge, label: { dx: 60, dy: -29, rotate: 1, size: 32 } },
  ],
  illustrations: [
    { slug: 'leap', image: leap, label: { dx: -15, dy: -25, rotate: 3, size: 28 } },
    { slug: 'memento-mori', image: mementoMori, label: { dx: 204, dy: -20, rotate: 2, size: 30 } },
    { slug: 'welcome-to-the-jungle', image: jungle, label: { dx: 74, dy: 392, rotate: 1.5, size: 32 } },
    {},
  ],
  advertising: [
    { slug: 'tanishq', image: tanishq, label: { dx: -63, dy: 329, rotate: -2, size: 30 } },
    { slug: 'dettol', image: dettol, label: { dx: 258, dy: 22, rotate: -3, size: 32 } },
    {},
    {},
  ],
  experimental: [
    { slug: 'people', image: people, label: { dx: -11, dy: -10, rotate: -2, size: 34 } },
    { slug: 'dahl', image: dahl, label: { dx: 173, dy: -13, rotate: -1, size: 36 } },
    { slug: 'feed-the-fins', image: feedTheFins, label: { dx: -11, dy: 373, rotate: -2, size: 34 } },
    { slug: 'me-twice', image: meTwice, label: { dx: 316, dy: 378, rotate: 3, size: 38 } },
  ],
};

/** Inner card height (design px) for one or two rows of tiles, footer row included. */
const gridCardHeight = (count: number) => (Math.ceil(count / 2) === 1 ? 680 : 1119);

function CategoryPage({ id }: { id: CategoryId }) {
  const items = grids[id];
  return (
    <OverviewLayout title={categories[id].title} cardHeight={gridCardHeight(items.length)}>
      <CategoryGrid items={items} />
    </OverviewLayout>
  );
}

export const BrandingPage = () => <CategoryPage id="branding" />;

export function IllustrationsPage() {
  // The jungle page has music. Safari only allows it if sound is switched on during the click itself.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest('a');
      if (link && link.pathname === projects['welcome-to-the-jungle'].path) unlockSound();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return <CategoryPage id="illustrations" />;
}

export const AdvertisingPage = () => <CategoryPage id="advertising" />;
export const ExperimentalPage = () => <CategoryPage id="experimental" />;
