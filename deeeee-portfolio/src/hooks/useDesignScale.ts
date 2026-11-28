import { useLayoutEffect } from 'react';

export const DESIGN_WIDTH = 1440;
/**
 * Rendering the 1440px frames edge to edge on a laptop reads like a 150% browser zoom, so on
 * wide screens one design px is drawn smaller and the layout becomes a centred column:
 * - narrow viewports (< 1008px): the frame fills the width, as before
 * - 1008px to 1512px: a fixed 0.7 scale (1008px column)
 * - wider: the column keeps to two thirds of the viewport
 * Mirrored by the CSS fallback for --u in styles/tokens.css.
 */
export const BASE_SCALE = 0.7;
export const WIDE_FRACTION = 2 / 3;

export function designScale(viewportWidth: number): number {
  return Math.max(Math.min(viewportWidth / DESIGN_WIDTH, BASE_SCALE), (viewportWidth * WIDE_FRACTION) / DESIGN_WIDTH);
}

/** Keeps the --u custom property (one design pixel) in sync with the viewport width. */
export function useDesignScale(): void {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const update = () => root.style.setProperty('--u', `${designScale(root.clientWidth)}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);
}
