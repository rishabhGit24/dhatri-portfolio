import type { Theme } from '@/app/providers/SettingsProvider';
import type { ProjectSlug } from '@/content/catalog';

/** Home frame (design px). The three Figma frames place things slightly differently per theme. */
export const HOME_SIZE = { width: 1440, height: 1350 };
/** The girl + strings artwork covers this band of the frame. */
export const ART_BOX = { x: 0, y: 300, w: 1440, h: 935 };

type Rect = { x: number; y: number; w: number; h: number };
export interface Eye {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface HomeTile {
  slug: ProjectSlug;
  rect: Rect;
  /** Hover sticker offset from the tile's top-left. */
  label: { dx: number; dy: number; size: number; rotate: number };
}

export interface HomeLayout {
  tiles: HomeTile[];
  eyes: [Eye, Eye];
  /** Hover area for the "Dhatri N Prasad" label. */
  girl: Rect;
}

const labels = {
  oasis: { dx: -227, dy: 41, size: 28, rotate: -3 },
  tanishq: { dx: -65, dy: -35, size: 34, rotate: 2 },
  dettol: { dx: -231, dy: -25, size: 30, rotate: -3 },
  leap: { dx: 23, dy: 195, size: 40, rotate: 4 },
  scalebridge: { dx: -189, dy: 8, size: 30, rotate: 1 },
} as const;

const tiles = (rects: Record<'oasis' | 'tanishq' | 'dettol' | 'leap' | 'scalebridge', [number, number, number, number]>) =>
  (Object.keys(rects) as (keyof typeof rects)[]).map((slug) => {
    const [x, y, w, h] = rects[slug];
    return { slug, rect: { x, y, w, h }, label: labels[slug] };
  });

export const homeLayouts: Record<Theme, HomeLayout> = {
  grape: {
    tiles: tiles({
      oasis: [867, 361, 266, 230],
      tanishq: [1136, 661, 218, 228],
      dettol: [474, 694, 204, 172],
      leap: [81, 802, 176, 193],
      scalebridge: [301, 423, 212, 210],
    }),
    eyes: [
      { cx: 929, cy: 872, rx: 40, ry: 47 },
      { cx: 1007, cy: 874, rx: 36, ry: 41 },
    ],
    girl: { x: 860, y: 780, w: 250, h: 450 },
  },
  jam: {
    tiles: tiles({
      oasis: [868, 330, 265, 231],
      tanishq: [1134, 634, 219, 228],
      dettol: [480, 695, 205, 172],
      leap: [79, 811, 175, 194],
      scalebridge: [297, 431, 212, 210],
    }),
    eyes: [
      { cx: 926, cy: 862, rx: 40, ry: 47 },
      { cx: 1003, cy: 863, rx: 36, ry: 41 },
    ],
    girl: { x: 857, y: 770, w: 250, h: 450 },
  },
  moss: {
    tiles: tiles({
      oasis: [861, 352, 266, 232],
      tanishq: [1134, 670, 220, 229],
      dettol: [473, 699, 203, 171],
      leap: [80, 806, 171, 193],
      scalebridge: [283, 425, 212, 210],
    }),
    eyes: [
      { cx: 913, cy: 866, rx: 41, ry: 48 },
      { cx: 990, cy: 870, rx: 37, ry: 42 },
    ],
    girl: { x: 843, y: 772, w: 250, h: 450 },
  },
};

/** The string to the ScaleBridge tile: how far it moves (with its tile) from the Grape frame, and its colour. */
export const scaleBridgeThread: Record<Theme, { shift: [number, number]; colour: string }> = {
  grape: { shift: [0, 0], colour: '#f6f4ee' },
  jam: { shift: [-4, 8], colour: '#f6f4ee' },
  moss: { shift: [-18, 2], colour: '#000' },
};
