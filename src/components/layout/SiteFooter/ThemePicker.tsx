import { useEffect, useId, useRef, useState } from 'react';
import type { FC, SVGProps } from 'react';

import { THEMES, useSettings } from '@/app/providers/SettingsProvider';
import type { Theme } from '@/app/providers/SettingsProvider';
import PickerGrape from '@/assets/chrome/picker-grape.svg?react';
import PickerJam from '@/assets/chrome/picker-jam.svg?react';
import PickerMoss from '@/assets/chrome/picker-moss.svg?react';
import styles from './SiteFooter.module.css';

const PILLS: Record<Theme, FC<SVGProps<SVGSVGElement>>> = {
  grape: PickerGrape,
  jam: PickerJam,
  moss: PickerMoss,
};
const NAMES: Record<Theme, string> = { grape: 'Grape', jam: 'Jam', moss: 'Moss' };

/** Colour picker pill (bottom-left). Opens a small hand-drawn list of the three themes. */
export function ThemePicker() {
  const { theme, setTheme } = useSettings();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const Current = PILLS[theme];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={styles.picker}>
      <button
        type="button"
        className={styles.pill}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Colour theme: ${NAMES[theme]}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Current className={styles.pillSvg} />
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label="Colour theme" className={styles.options}>
          {THEMES.filter((t) => t !== theme).map((t) => {
            const Pill = PILLS[t];
            return (
              <li key={t} role="option" aria-selected={false} data-theme={t}>
                <button
                  type="button"
                  className={styles.pill}
                  onClick={() => {
                    setTheme(t);
                    setOpen(false);
                  }}
                >
                  <Pill className={styles.pillSvg} />
                  <span className="sr-only">{NAMES[t]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
