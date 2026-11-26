import { useEffect, useRef } from 'react';

export interface PointerPos {
  x: number;
  y: number;
}

/**
 * Calls `onMove` with the latest pointer position once per animation frame.
 * Using a ref-based callback keeps consumers free of re-renders.
 */
export function usePointer(onMove: (p: PointerPos) => void): void {
  const cb = useRef(onMove);
  cb.current = onMove;
  useEffect(() => {
    let frame = 0;
    let last: PointerPos | null = null;
    const handle = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (last) cb.current(last);
        });
      }
    };
    window.addEventListener('pointermove', handle, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handle);
      cancelAnimationFrame(frame);
    };
  }, []);
}
