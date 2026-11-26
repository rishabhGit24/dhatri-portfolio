import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { storage } from '@/lib/storage';

export const THEMES = ['grape', 'jam', 'moss'] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = 'moss';

const THEME_KEY = 'deeeee:theme';
const CURSOR_KEY = 'deeeee:custom-cursor';

interface Settings {
  theme: Theme;
  setTheme: (t: Theme) => void;
  customCursor: boolean;
  setCustomCursor: (on: boolean) => void;
}

const SettingsContext = createContext<Settings | null>(null);

const isTheme = (v: string | null): v is Theme => (THEMES as readonly string[]).includes(v ?? '');

/** `?theme=jam` in the URL wins (handy for sharing a colourway), then the saved choice. */
const readTheme = (): Theme => {
  const fromUrl = new URLSearchParams(window.location.search).get('theme');
  if (isTheme(fromUrl)) return fromUrl;
  const saved = storage.get(THEME_KEY);
  return isTheme(saved) ? saved : DEFAULT_THEME;
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readTheme);
  const [customCursor, setCursorState] = useState(() => storage.get(CURSOR_KEY) !== 'off');

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useLayoutEffect(() => {
    document.documentElement.dataset.customCursor = customCursor ? 'on' : 'off';
  }, [customCursor]);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    storage.set(THEME_KEY, t);
  }, []);
  const setCustomCursor = useCallback((on: boolean) => {
    setCursorState(on);
    storage.set(CURSOR_KEY, on ? 'on' : 'off');
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, customCursor, setCustomCursor }),
    [theme, setTheme, customCursor, setCustomCursor],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
