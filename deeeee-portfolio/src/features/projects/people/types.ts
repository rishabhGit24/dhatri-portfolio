import type { FC, SVGProps } from 'react';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type SvgComponent = FC<SVGProps<SVGSVGElement>>;

export interface PeopleOverviewItem {
  slug: string;
  caption: string;
  thumb: string;
  captionSvg: string;
  /** Polaroid frame, photo and caption boxes in overview-frame design px. */
  frame: Rect;
  photo: Rect;
  captionBox: Rect;
}

export interface PeopleDetail {
  photo: string;
  Title: SvgComponent;
  /** Title follows the theme colour (true) or stays black as drawn (false). */
  titleThemed: boolean;
  captionSvg: string;
  yearSvg: string;
  year: string;
  /** Detail-frame design px. */
  layout: {
    polaroid: Rect;
    photo: Rect;
    control: Rect;
    title: Rect;
    caption: Rect;
    yearBox: Rect;
  };
}

export interface PeopleManifest {
  heading: { Svg: SvgComponent; box: Rect };
  Control: SvgComponent;
  overview: PeopleOverviewItem[];
  details: Record<string, PeopleDetail>;
}
