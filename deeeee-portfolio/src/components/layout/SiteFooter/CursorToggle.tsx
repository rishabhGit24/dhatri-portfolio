import { useSettings } from '@/app/providers/SettingsProvider';
import Checkbox from '@/assets/chrome/checkbox.svg?react';
import CustomCursorLabel from '@/assets/chrome/custom-cursor-label.svg?react';
import { TickIcon } from '@/components/ui/HandIcons/HandIcons';
import styles from './SiteFooter.module.css';

/** "Custom Cursor" checkbox — the star cursor is on by default. */
export function CursorToggle() {
  const { customCursor, setCustomCursor } = useSettings();
  return (
    <label className={styles.cursorToggle}>
      <input
        type="checkbox"
        className="sr-only"
        checked={customCursor}
        onChange={(e) => setCustomCursor(e.target.checked)}
      />
      <CustomCursorLabel className={styles.cursorLabel} aria-hidden="true" />
      <span className="sr-only">Custom cursor</span>
      <span className={styles.box}>
        <Checkbox className={styles.boxSvg} aria-hidden="true" />
        {customCursor && <TickIcon className={styles.tick} />}
      </span>
    </label>
  );
}
