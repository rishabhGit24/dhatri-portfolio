import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/** Small cross-component UI state: the menu overlay and the logo hover (drives the blush). */
interface UiState {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  logoHovered: boolean;
  setLogoHovered: (hovered: boolean) => void;
}

const UiContext = createContext<UiState | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  // `?menu=open` deep-links straight into the menu.
  const [menuOpen, setMenuOpen] = useState(() => new URLSearchParams(window.location.search).get('menu') === 'open');
  const [logoHovered, setLogoHovered] = useState(false);
  const value = useMemo(() => ({ menuOpen, setMenuOpen, logoHovered, setLogoHovered }), [menuOpen, logoHovered]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi(): UiState {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside <UiProvider>');
  return ctx;
}
