import { useId, useRef } from 'react';

import { usePointer } from '@/hooks/usePointer';
import { boxStyle } from '@/lib/units';
import styles from './FollowEyes.module.css';

export interface Pupil {
  /** Rest position and radii, in the image's own px. */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface Cheek {
  /** Blush centre and radii, in the image's own px. */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface EyeHole {
  /** The see-through eye area in the image (its own px). */
  x: number;
  y: number;
  w: number;
  h: number;
}

interface FollowEyesProps {
  src: string;
  alt: string;
  /** Image size in its own px. */
  size: { width: number; height: number };
  /** Where it sits, in design px (parent-local). */
  box: { x: number; y: number; w: number };
  pupils: [Pupil, Pupil];
  eyes: [EyeHole, EyeHole];
  eyeWhite: string;
  /** Pupil ink, as drawn. */
  pupilColour: string;
  /** Cheeks that blush while the drawing is hovered (like the home page girl). */
  blush?: Cheek[];
  /** Blush now, hovered or not (e.g. when someone clicks her name). */
  blushing?: boolean;
  /** Anchor id, so a link can bring the drawing into view. */
  id?: string;
  /** How far the pupils may travel, as a share of the room left in each eye. */
  reach?: { x: number; y: number };
}

/**
 * A drawing whose eyes follow the pointer. The image has see-through eyes; under it an SVG
 * paints the eye whites and the pupils, so the drawing's own lines and fringe stay on top.
 */
export function FollowEyes({
  src,
  alt,
  size,
  box,
  pupils,
  eyes,
  eyeWhite,
  pupilColour,
  blush,
  blushing = false,
  id,
  reach = { x: 0.55, y: 0.4 },
}: FollowEyesProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const blurId = `blush-blur-${useId().replace(/:/g, '')}`;
  const dots = useRef<(SVGEllipseElement | null)[]>([]);

  usePointer(({ x, y }) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const k = size.width / r.width; // image px per screen px
    const px = (x - r.left) * k;
    const py = (y - r.top) * k;
    pupils.forEach((p, i) => {
      const el = dots.current[i];
      if (!el) return;
      const e = eyes[i];
      const dx = px - p.cx;
      const dy = py - p.cy;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, dist / (size.width * 0.6));
      const maxX = Math.max(0, (e.w / 2 - p.rx) * reach.x);
      const maxY = Math.max(0, (e.h / 2 - p.ry) * reach.y);
      el.setAttribute('cx', String(p.cx + (dx / dist) * maxX * pull));
      el.setAttribute('cy', String(p.cy + (dy / dist) * maxY * pull));
    });
  });

  return (
    <div
      id={id}
      className={styles.wrap}
      data-blush={blushing || undefined}
      style={boxStyle({ ...box, h: (box.w * size.height) / size.width })}
    >
      <svg
        ref={svgRef}
        className={styles.layer}
        viewBox={`0 0 ${size.width} ${size.height}`}
        aria-hidden="true"
      >
        {eyes.map((e, i) => (
          <rect key={i} x={e.x} y={e.y} width={e.w} height={e.h} fill={eyeWhite} />
        ))}
        {pupils.map((p, i) => (
          <ellipse
            key={i}
            ref={(el) => {
              dots.current[i] = el;
            }}
            fill={pupilColour}
            cx={p.cx}
            cy={p.cy}
            rx={p.rx}
            ry={p.ry}
          />
        ))}
      </svg>
      <img className={styles.layer} src={src} alt={alt} draggable={false} />
      {blush && (
        <svg
          className={styles.layer}
          viewBox={`0 0 ${size.width} ${size.height}`}
          aria-hidden="true"
        >
          <defs>
            <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={size.width / 90} />
            </filter>
          </defs>
          <g className={styles.blush} filter={`url(#${blurId})`}>
            {blush.map((c, i) => (
              <ellipse key={i} cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
