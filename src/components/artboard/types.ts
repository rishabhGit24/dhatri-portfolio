/** Shapes emitted by tools/figma-export/pagekit.py (card-local design px). */
export interface ArtSlice {
  src: string;
  y: number;
  h: number;
}

export interface ArtBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ArtSprite extends ArtBox {
  src: string;
}

export interface ArtImage extends ArtBox {
  /** Full-resolution file opened in the lightbox. */
  full: string;
  alt: string;
}
