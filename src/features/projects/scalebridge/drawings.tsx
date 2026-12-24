import type { CSSProperties } from 'react';

import type { Box } from '@/lib/units';
import { boxStyle } from '@/lib/units';
import styles from './ScaleBridgePage.module.css';

const PURPLE = '#744b9e';

/** The logo: cables fanning out from one point. Drawn in the design screenshot's px (505.4 x 153.4). */
export function LogoMark({ box }: { box: Box }) {
  // top and bottom edge of each white cable: y at x = 240, and slope
  const cables = [
    [16.0, 21.0, 0.1692],
    [32.8, 38.0, 0.3315],
    [57.6, 63.1, 0.583],
    [107.9, 115.1, 1.1],
  ];
  const at = (x: number, y0: number, m: number) => `${x} ${(y0 + m * (x - 240)).toFixed(2)}`;
  return (
    <svg
      className={`${styles.overflow} ${styles.logo}`}
      data-cursor="hover"
      style={boxStyle(box)}
      viewBox="0 0 505.4 153.4"
      role="img"
      aria-label="ScaleBridge logo"
    >
      <clipPath id="sb-logo">
        <rect width="505.4" height="153.4" rx="45" />
      </clipPath>
      <rect width="505.4" height="153.4" rx="45" />
      <g clipPath="url(#sb-logo)">
        <path d="M141.4 0L150.6 0L22 153.1L17 149.5L20.2 144.4Z" fill={PURPLE} />
        {cables.map(([top, bottom, m], i) => (
          <path
            key={m}
            d={`M${at(142.7, top, m)}L${at(520, top, m)}L${at(520, bottom, m)}L${at(142.7, bottom, m)}Z`}
            fill="#fff"
            className={styles.cable}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </g>
      <path d="M142.7 -0.5L152 1.1L150.4 16.6L138.7 3.7Z" fill="#fff" />
    </svg>
  );
}

/** Smooth open curve through points (Catmull-Rom). */
function curve(points: [number, number][]) {
  let d = `M${points[0].join(' ')}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [
      points[Math.max(i - 1, 0)],
      points[i],
      points[i + 1],
      points[Math.min(i + 2, points.length - 1)],
    ];
    const c = [
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
    ];
    d += `C${c.map((v) => v.toFixed(2)).join(' ')} ${p2.join(' ')}`;
  }
  return d;
}

/* prettier-ignore */
const LOOPS: [number, number][][] = [
  [[484.5, 1037.2], [478, 1035.6], [462, 1033.4], [447, 1032.6], [430, 1033.3], [415, 1036.6], [402, 1041], [394, 1045.5], [392.2, 1049], [396, 1052.4], [410, 1054.6], [430, 1056.5], [450, 1057], [470, 1056.3], [482, 1054.6], [489.5, 1051.8], [491.6, 1048.8], [488.5, 1045], [481, 1040.2], [474, 1036.8], [466, 1034.4]],
  [[389, 1055], [400, 1053.9], [410, 1052.5], [420, 1051.3], [445, 1051], [457, 1050.3], [470, 1051.7], [482, 1052.8], [495, 1053.6], [506, 1055.6], [514, 1059.2], [516.2, 1062.2], [513, 1065.4], [503, 1067.3], [480, 1067.6], [455, 1066.4], [430, 1065.4], [400, 1065.1], [374, 1064.4], [371.4, 1062], [375.5, 1057.8], [384, 1055.4], [400, 1054.4]],
  [[500, 1067.4], [514, 1069], [526, 1067.5], [545, 1067.4], [556, 1069.6], [565, 1074.4], [569, 1078.8], [566, 1082.6], [556, 1083.6], [530, 1083.3], [510, 1082.1], [499, 1079], [495, 1075.2], [498.5, 1071], [507, 1068.6], [518, 1068.3]],
];

/** The loops drawn around three phrases of the concept (points in the design screenshot's px). */
export function Ellipses() {
  return (
    <svg className={styles.loops} viewBox="42.5 962.4 587.9 152" aria-hidden="true">
      {LOOPS.map((l, i) => (
        <path key={l[0][0]} d={curve(l)} pathLength={1} style={{ '--i': i } as CSSProperties} />
      ))}
    </svg>
  );
}

interface Diagram {
  /** Hover area: x, y, width, height. */
  area: [number, number, number, number];
  /** Drawn one after another on hover: circles as [cx, cy, r], lines as path data. */
  strokes: { shape: [number, number, number] | string; width: number }[];
  /** The purple circle, which pops in last. */
  point: [number, number, number];
}

const DIAGRAMS: Diagram[] = [
  {
    area: [75, 315, 325, 116],
    strokes: [
      { shape: [131.9, 372.6, 51], width: 1.5 },
      { shape: 'M193.3 374.7H316', width: 0.8 },
    ],
    point: [359.6, 375.3, 30.4],
  },
  {
    area: [112, 545, 268, 268],
    strokes: [
      { shape: [247.9, 568.6, 15.4], width: 1.5 },
      { shape: 'M246.6 591V639.4', width: 0.8 },
      { shape: [355.6, 679.8, 15.4], width: 1.5 },
      { shape: 'M334 681.8H286', width: 0.8 },
      { shape: [247.6, 789.4, 15.4], width: 1.5 },
      { shape: 'M246.6 767.6V719', width: 0.8 },
      { shape: [136.2, 681.4, 15.4], width: 1.5 },
      { shape: 'M157 681.3H205', width: 0.8 },
    ],
    point: [247, 680, 27],
  },
  {
    area: [76, 930, 328, 110],
    strokes: [
      { shape: [100.8, 955.3, 16.4], width: 1.15 },
      { shape: 'M115 969.2L169.6 1006.8', width: 0.8 },
      { shape: [188, 1016.2, 16.4], width: 1.15 },
      { shape: 'M208 1010.6L249 986.8', width: 0.8 },
      { shape: [267.2, 976.2, 16.4], width: 1.15 },
      { shape: 'M290 974.4H358.6', width: 0.8 },
    ],
    point: [379, 973.3, 16.4],
  },
  {
    area: [142, 1158, 196, 258],
    strokes: [
      { shape: 'M208 1230A60.3 59 0 0 1 208 1348', width: 1.9 },
      { shape: 'M210.6 1167A119 119.9 0 0 1 209.4 1406.8', width: 1.15 },
    ],
    point: [188.7, 1290, 38.6],
  },
];

/**
 * The four brand illustrations, in the design screenshot's px (origin: card left, part top).
 * Hovering one draws it again, line by line, ending on its purple circle.
 */
export function BrandDiagrams() {
  return (
    <svg
      className={styles.diagrams}
      viewBox="40 0 598.2 1496"
      role="img"
      aria-label="Four brand diagrams made of circles and lines, each with one purple circle"
    >
      {DIAGRAMS.map(({ area: [x, y, width, height], strokes, point: [cx, cy, r] }) => (
        <g
          key={y}
          className={styles.diagram}
          style={
            { '--step': `${900 / strokes.length}ms`, '--count': strokes.length } as CSSProperties
          }
          data-cursor="hover"
        >
          <rect x={x} y={y} width={width} height={height} fill="transparent" />
          <g fill="none" stroke="#231f20">
            {strokes.map(({ shape, width: strokeWidth }, i) => {
              const common = {
                strokeWidth,
                pathLength: 1,
                className: styles.stroke,
                style: { '--i': i } as CSSProperties,
              };
              return typeof shape === 'string' ? (
                <path key={i} d={shape} {...common} />
              ) : (
                <circle key={i} cx={shape[0]} cy={shape[1]} r={shape[2]} {...common} />
              );
            })}
          </g>
          <circle className={styles.point} cx={cx} cy={cy} r={r} fill={PURPLE} />
        </g>
      ))}
    </svg>
  );
}
