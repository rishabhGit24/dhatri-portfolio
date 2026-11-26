import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

import type { ArtSprite } from '@/components/artboard/types';
import { u } from '@/lib/units';
import styles from './BubbleField.module.css';

/** [template, a, b, c, d, tx, ty, restCenterX, restCenterY, radius] */
type BubbleRow = number[];

interface BubbleFieldProps {
  templates: ArtSprite[];
  bubbles: BubbleRow[];
  /** Artboard size in design px (to map the pointer into design space). */
  width: number;
  height: number;
}

/* Physics tuning, all in design px. */
const REACH = 70; // how far beyond a bubble's edge the cursor starts pushing it
const PUSH = 2.6; // push strength
const SPRING = 0.045; // pull back to the rest position
const DAMPING = 0.84;
const MAX_OFFSET = 160;
const REST_EPSILON = 0.05;

const transformOf = (b: BubbleRow, dx: number, dy: number) =>
  `translate(${u(b[5] + dx)}, ${u(b[6] + dy)}) matrix(${b[1]}, ${b[2]}, ${b[3]}, ${b[4]}, 0, 0)`;

/**
 * Soap bubbles that drift apart as the cursor moves through them, like walking through a
 * room full of balloons, then spring back. Positions are written straight to the DOM
 * inside one requestAnimationFrame loop that sleeps when everything is at rest.
 */
export function BubbleField({ templates, bubbles, width, height }: BubbleFieldProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const n = bubbles.length;
    const dx = new Float32Array(n);
    const dy = new Float32Array(n);
    const vx = new Float32Array(n);
    const vy = new Float32Array(n);
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const tick = () => {
      frame = 0;
      let moving = false;
      for (let i = 0; i < n; i++) {
        const b = bubbles[i];
        let ax = -SPRING * dx[i];
        let ay = -SPRING * dy[i];
        if (pointer) {
          const ox = b[7] + dx[i] - pointer.x;
          const oy = b[8] + dy[i] - pointer.y;
          const dist = Math.hypot(ox, oy) || 0.001;
          const reach = b[9] + REACH;
          if (dist < reach) {
            const force = ((reach - dist) / reach) * PUSH;
            ax += (ox / dist) * force;
            ay += (oy / dist) * force;
          }
        }
        vx[i] = (vx[i] + ax) * DAMPING;
        vy[i] = (vy[i] + ay) * DAMPING;
        dx[i] = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, dx[i] + vx[i]));
        dy[i] = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, dy[i] + vy[i]));
        const active =
          Math.abs(vx[i]) > REST_EPSILON ||
          Math.abs(vy[i]) > REST_EPSILON ||
          Math.abs(dx[i]) > REST_EPSILON ||
          Math.abs(dy[i]) > REST_EPSILON;
        if (active) {
          moving = true;
          const node = nodes.current[i];
          if (node) node.style.transform = transformOf(b, dx[i], dy[i]);
        } else if (dx[i] !== 0 || dy[i] !== 0) {
          dx[i] = dy[i] = vx[i] = vy[i] = 0;
          const node = nodes.current[i];
          if (node) node.style.transform = transformOf(b, 0, 0);
        }
      }
      if (moving || pointer) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const toLocal = (clientX: number, clientY: number) => {
      const rect = layer.getBoundingClientRect();
      const scale = rect.width / width;
      const x = (clientX - rect.left) / scale;
      const y = (clientY - rect.top) / scale;
      const inside = x > -REACH && x < width + REACH && y > -REACH && y < height + REACH;
      return inside ? { x, y } : null;
    };
    const onPointer = (e: PointerEvent) => {
      pointer = toLocal(e.clientX, e.clientY);
      if (pointer) wake();
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      pointer = t ? toLocal(t.clientX, t.clientY) : null;
      if (pointer) wake();
    };
    const clear = () => {
      pointer = null;
      wake();
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', clear, { passive: true });
    document.documentElement.addEventListener('pointerleave', clear);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', clear);
      document.documentElement.removeEventListener('pointerleave', clear);
      window.removeEventListener('blur', clear);
      cancelAnimationFrame(frame);
    };
  }, [bubbles, width, height]);

  return (
    <div ref={layerRef} className={styles.layer} aria-hidden="true">
      {bubbles.map((b, i) => {
        const t = templates[b[0]];
        const style: CSSProperties = {
          left: u(t.x),
          top: u(t.y),
          width: u(t.w),
          height: u(t.h),
          transform: transformOf(b, 0, 0),
        };
        return (
          <img
            key={i}
            ref={(el) => {
              nodes.current[i] = el;
            }}
            className={styles.bubble}
            src={t.src}
            alt=""
            draggable={false}
            loading="lazy"
            decoding="async"
            style={style}
          />
        );
      })}
    </div>
  );
}
