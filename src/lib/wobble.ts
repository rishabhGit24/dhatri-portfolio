/** Deterministic "hand-drawn" SVG shapes: slightly uneven edges, same result every render. */

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/** Rectangle whose edges wander by up to `amp` px. */
export function wobblyRect(w: number, h: number, seed = 1, amp = 3, inset = 4): string {
  const r = rng(seed);
  const j = () => (r() - 0.5) * 2 * amp;
  const pts: [number, number][] = [];
  const steps = 6;
  for (let i = 0; i < steps; i++) pts.push([inset + ((w - 2 * inset) * i) / steps, inset + j()]);
  for (let i = 0; i < steps; i++) pts.push([w - inset + j(), inset + ((h - 2 * inset) * i) / steps]);
  for (let i = 0; i < steps; i++) pts.push([w - inset - ((w - 2 * inset) * i) / steps, h - inset + j()]);
  for (let i = 0; i < steps; i++) pts.push([inset + j(), h - inset - ((h - 2 * inset) * i) / steps]);
  return smooth(pts);
}

/** Circle with a slightly uneven radius. */
export function wobblyCircle(cx: number, cy: number, radius: number, seed = 1, amp = 3): string {
  const r = rng(seed);
  const n = 14;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = radius + (r() - 0.5) * 2 * amp;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return smooth(pts);
}

/** Closed Catmull-Rom spline through the points, as cubic Béziers. */
function smooth(p: [number, number][]): string {
  const n = p.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n];
    const p1 = p[i];
    const p2 = p[(i + 1) % n];
    const p3 = p[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}
