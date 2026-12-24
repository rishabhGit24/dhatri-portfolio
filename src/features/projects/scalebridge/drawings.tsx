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
      className={styles.overflow}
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
        {cables.map(([top, bottom, m]) => (
          <path
            key={m}
            d={`M${at(142.7, top, m)}L${at(520, top, m)}L${at(520, bottom, m)}L${at(142.7, bottom, m)}Z`}
            fill="#fff"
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
      {LOOPS.map((l) => (
        <path key={l[0][0]} d={curve(l)} />
      ))}
    </svg>
  );
}

/** The four brand illustrations, in the design screenshot's px (origin: card left, part top). */
export function BrandDiagrams() {
  return (
    <svg
      className={styles.diagrams}
      viewBox="40 0 598.2 1496"
      role="img"
      aria-label="Four brand diagrams made of circles and lines, each with one purple circle"
    >
      <g fill="none" stroke="#231f20" strokeWidth="1.5">
        <circle cx="131.9" cy="372.6" r="51" />
        <circle cx="247.9" cy="568.6" r="15.4" />
        <circle cx="136.2" cy="681.4" r="15.4" />
        <circle cx="355.6" cy="679.8" r="15.4" />
        <circle cx="247.6" cy="789.4" r="15.4" />
        <path d="M208 1230A60.3 59 0 0 1 208 1348" strokeWidth="1.9" />
      </g>
      <g fill="none" stroke="#231f20" strokeWidth="1.15">
        <circle cx="100.8" cy="955.3" r="16.4" />
        <circle cx="188" cy="1016.2" r="16.4" />
        <circle cx="267.2" cy="976.2" r="16.4" />
        <path d="M210.6 1167A119 119.9 0 0 1 209.4 1406.8" />
      </g>
      <g fill="none" stroke="#231f20" strokeWidth="0.8">
        <path d="M193.3 374.7H316M246.6 591V639.4M246.6 719V767.6M157 681.3H205M286 681.8H334M115 969.2L169.6 1006.8M208 1010.6L249 986.8M290 974.4H358.6" />
      </g>
      <g fill={PURPLE}>
        <circle cx="359.6" cy="375.3" r="30.4" />
        <circle cx="247" cy="680" r="27" />
        <circle cx="379" cy="973.3" r="16.4" />
        <circle cx="188.7" cy="1290" r="38.6" />
      </g>
    </svg>
  );
}
