import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import type { LightboxImage } from '@/app/providers/LightboxProvider';
import { CloseBoxIcon } from '../HandIcons/HandIcons';
import styles from './Lightbox.module.css';

/** Full-screen image viewer used by every level-3 page. Esc / backdrop / cross close it. */
export function Lightbox({ image, onClose }: { image: LightboxImage; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label={image.alt} onClick={onClose}>
      <img className={styles.image} src={image.src} alt={image.alt} onClick={(e) => e.stopPropagation()} />
      <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close image">
        <CloseBoxIcon />
      </button>
    </div>,
    document.body,
  );
}
