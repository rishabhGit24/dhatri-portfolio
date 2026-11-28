import { useRef } from 'react';

import { useUi } from '@/app/providers/UiProvider';
import { HoverLabel } from '@/components/ui/HoverLabel/HoverLabel';
import { site } from '@/content/site';
import { usePointer } from '@/hooks/usePointer';
import { boxStyle } from '@/lib/units';
import type { Eye, HomeLayout } from './layout';
import { HOME_SIZE } from './layout';
import styles from './HomePage.module.css';

const PUPIL_R = 14;

/**
 * Eyes that follow the cursor, a blush while the logo is hovered, and the name label on hover.
 * Drawn as an SVG in frame coordinates on top of the girl artwork.
 */
export function Girl({ layout }: { layout: HomeLayout }) {
  const { logoHovered } = useUi();
  const svgRef = useRef<SVGSVGElement>(null);
  const pupils = useRef<(SVGCircleElement | null)[]>([]);

  usePointer(({ x, y }) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const k = HOME_SIZE.width / r.width;
    const px = (x - r.left) * k;
    const py = (y - r.top) * k;
    layout.eyes.forEach((eye, i) => {
      const el = pupils.current[i];
      if (!el) return;
      const dx = px - eye.cx;
      const dy = py - eye.cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxX = eye.rx - PUPIL_R - 3;
      const maxY = eye.ry - PUPIL_R - 3;
      const reach = Math.min(1, dist / 260);
      el.setAttribute('cx', String(eye.cx + (dx / dist) * maxX * reach));
      el.setAttribute('cy', String(eye.cy + (dy / dist) * maxY * reach));
    });
  });

  const clip = (eye: Eye, i: number) => (
    <clipPath id={`eye-clip-${i}`} key={i}>
      <ellipse cx={eye.cx} cy={eye.cy} rx={eye.rx - 2} ry={eye.ry - 2} />
    </clipPath>
  );

  return (
    <>
      <svg
        ref={svgRef}
        className={styles.eyes}
        viewBox={`0 0 ${HOME_SIZE.width} ${HOME_SIZE.height}`}
        aria-hidden="true"
      >
        <defs>
          {layout.eyes.map(clip)}
          <filter id="blush-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {layout.eyes.map((eye, i) => (
          <circle
            key={i}
            ref={(el) => {
              pupils.current[i] = el;
            }}
            cx={eye.cx - eye.rx * 0.35}
            cy={eye.cy + eye.ry * 0.3}
            r={PUPIL_R}
            fill="#231f20"
            clipPath={`url(#eye-clip-${i})`}
          />
        ))}
        <g className={styles.blush} data-on={logoHovered} filter="url(#blush-blur)">
          <ellipse cx={layout.eyes[0].cx - 6} cy={layout.eyes[0].cy + layout.eyes[0].ry + 22} rx={20} ry={9} />
          <ellipse cx={layout.eyes[1].cx + 8} cy={layout.eyes[1].cy + layout.eyes[1].ry + 22} rx={18} ry={9} />
        </g>
      </svg>
      <div className={`label-host ${styles.girlHit}`} style={boxStyle(layout.girl)} aria-label={site.name} role="img">
        <HoverLabel text={site.name} x={layout.girl.w - 10} y={-30} rotate={3} size={34} />
      </div>
    </>
  );
}
