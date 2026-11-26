import { useEffect, useRef } from 'react';

import { useSettings } from '@/app/providers/SettingsProvider';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import pointerImg from '@/assets/pointer/Vector.png';
import styles from './StarCursor.module.css';

const INTERACTIVE = 'a, button, [role="button"], input, label, select, summary, [data-cursor="hover"]';

/** Hand-drawn pointer that replaces the system cursor (toggle in the footer, on by default). */
export function StarCursor() {
  const { customCursor } = useSettings();
  const finePointer = useMediaQuery('(pointer: fine)');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!customCursor || !finePointer) return;
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.dataset.visible = 'true';
      const target = e.target as Element | null;
      el.dataset.hover = target?.closest?.(INTERACTIVE) ? 'true' : 'false';
    };
    const leave = () => (el.dataset.visible = 'false');
    const down = () => (el.dataset.pressed = 'true');
    const up = () => (el.dataset.pressed = 'false');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [customCursor, finePointer]);

  if (!customCursor || !finePointer) return null;
  return (
    <div ref={ref} className={styles.cursor} data-visible="false" aria-hidden="true">
      <img src={pointerImg} alt="" className={styles.pointer} />
    </div>
  );
}
