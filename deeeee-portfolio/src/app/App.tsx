import { Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, useLocation, useRoutes } from 'react-router-dom';

import { MenuOverlay } from '@/components/layout/MenuOverlay/MenuOverlay';
import { StarCursor } from '@/components/ui/StarCursor/StarCursor';
import { useDesignScale } from '@/hooks/useDesignScale';
import { LightboxProvider } from './providers/LightboxProvider';
import { SettingsProvider } from './providers/SettingsProvider';
import { UiProvider } from './providers/UiProvider';
import { routes } from './routes';

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return useRoutes(routes);
}

export function App() {
  useDesignScale();
  return (
    <SettingsProvider>
      <UiProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <LightboxProvider>
            <ScrollToTop />
            <Suspense fallback={null}>
              <AppRoutes />
            </Suspense>
            <MenuOverlay />
            <StarCursor />
          </LightboxProvider>
        </BrowserRouter>
      </UiProvider>
    </SettingsProvider>
  );
}
