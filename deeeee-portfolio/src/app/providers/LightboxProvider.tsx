import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { Lightbox } from '@/components/ui/Lightbox/Lightbox';

export interface LightboxImage {
  src: string;
  alt: string;
}

interface LightboxApi {
  open: (image: LightboxImage) => void;
  close: () => void;
}

const LightboxContext = createContext<LightboxApi | null>(null);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [image, setImage] = useState<LightboxImage | null>(null);
  const open = useCallback((img: LightboxImage) => setImage(img), []);
  const close = useCallback(() => setImage(null), []);
  const api = useMemo(() => ({ open, close }), [open, close]);
  return (
    <LightboxContext.Provider value={api}>
      {children}
      {image && <Lightbox image={image} onClose={close} />}
    </LightboxContext.Provider>
  );
}

export function useLightbox(): LightboxApi {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error('useLightbox must be used inside <LightboxProvider>');
  return ctx;
}
