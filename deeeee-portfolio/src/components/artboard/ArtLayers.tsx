import type { CSSProperties, ReactNode } from 'react';

import { useLightbox } from '@/app/providers/LightboxProvider';
import { boxStyle } from '@/lib/units';
import styles from './Artboard.module.css';
import type { ArtImage, ArtSprite } from './types';

interface SpriteProps {
  sprite: ArtSprite;
  /** 'wiggle' = shared wiggle on hover (arrows, flowers). */
  effect?: 'wiggle' | 'none';
  /** Wiggle pivot, CSS transform-origin. */
  origin?: string;
  angle?: number;
  style?: CSSProperties;
  className?: string;
}

/** A transparent artwork layer lifted out of the slices so it can move. */
export function Sprite({ sprite, effect = 'wiggle', origin = '50% 50%', angle, style, className }: SpriteProps) {
  const { src, ...box } = sprite;
  if (effect === 'none') {
    return <img className={[styles.sprite, className].filter(Boolean).join(' ')} src={src} alt="" style={boxStyle(box, style)} draggable={false} />;
  }
  return (
    <span
      className={[styles.spriteHost, 'wiggle-target', className].filter(Boolean).join(' ')}
      style={boxStyle(box, { ...style })}
      data-cursor="hover"
    >
      <img
        className={`${styles.sprite} wiggle-on-hover`}
        src={src}
        alt=""
        draggable={false}
        style={{ transformOrigin: origin, ...(angle ? ({ '--wiggle-angle': `${angle}deg` } as CSSProperties) : null) }}
      />
    </span>
  );
}

/**
 * Invisible button over an image baked into the slices; opens the full-res file.
 * `children` are hover layers positioned inside the image box (they animate on button hover).
 */
export function ImageButton({
  image,
  label,
  className,
  children,
}: {
  image: ArtImage;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const { open } = useLightbox();
  const { full, alt, ...box } = image;
  return (
    <button
      type="button"
      className={[styles.imageButton, className].filter(Boolean).join(' ')}
      style={boxStyle(box)}
      onClick={() => open({ src: full, alt: alt || label || 'Project image' })}
      aria-label={`Open image: ${alt || label || 'project image'}`}
    >
      {children}
    </button>
  );
}

/** Convenience: every image in a manifest as lightbox buttons. */
export function ImageButtons({ images, exclude = [] }: { images: Record<string, ArtImage>; exclude?: string[] }) {
  return (
    <>
      {Object.entries(images)
        .filter(([name]) => !exclude.includes(name))
        .map(([name, img]) => (
          <ImageButton key={name} image={img} label={name} />
        ))}
    </>
  );
}

/** Convenience: every sprite in a manifest with the wiggle effect. */
export function Sprites({ sprites, exclude = [] }: { sprites: Record<string, ArtSprite>; exclude?: string[] }) {
  return (
    <>
      {Object.entries(sprites)
        .filter(([name]) => !exclude.includes(name))
        .map(([name, s]) => (
          <Sprite key={name} sprite={s} />
        ))}
    </>
  );
}
