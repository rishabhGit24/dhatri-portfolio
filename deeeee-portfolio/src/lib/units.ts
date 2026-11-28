import type { CSSProperties } from 'react';

/** A length in Figma design pixels, scaled to the viewport (see tokens.css). */
export const u = (px: number): string => `calc(${px} * var(--u))`;

export interface Box {
  x: number;
  y: number;
  w: number;
  h?: number;
}

/** Absolute-position style for a box given in design pixels. */
export const boxStyle = ({ x, y, w, h }: Box, extra?: CSSProperties): CSSProperties => ({
  position: 'absolute',
  left: u(x),
  top: u(y),
  width: u(w),
  ...(h !== undefined ? { height: u(h) } : null),
  ...extra,
});
