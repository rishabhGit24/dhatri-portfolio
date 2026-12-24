import type { ComponentType } from 'react';
import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { HomePage } from '@/features/home/HomePage';

const page = <T extends Record<string, unknown>>(load: () => Promise<T>, name: keyof T) =>
  lazy(async () => ({ default: (await load())[name] as ComponentType }));

const BrandingPage = page(() => import('@/features/overview/CategoryPages'), 'BrandingPage');
const IllustrationsPage = page(() => import('@/features/overview/CategoryPages'), 'IllustrationsPage');
const AdvertisingPage = page(() => import('@/features/overview/CategoryPages'), 'AdvertisingPage');
const ExperimentalPage = page(() => import('@/features/overview/CategoryPages'), 'ExperimentalPage');
const OasisPage = page(() => import('@/features/projects/oasis/OasisPage'), 'OasisPage');
const ScaleBridgePage = page(
  () => import('@/features/projects/scalebridge/ScaleBridgePage'),
  'ScaleBridgePage',
);
const LeapPage = page(() => import('@/features/projects/leap/LeapPage'), 'LeapPage');
const MementoPage = page(() => import('@/features/projects/memento-mori/MementoPage'), 'MementoPage');
const JunglePage = page(
  () => import('@/features/projects/welcome-to-the-jungle/JunglePage'),
  'JunglePage',
);
const TanishqPage = page(() => import('@/features/projects/tanishq/TanishqPage'), 'TanishqPage');
const DettolPage = page(() => import('@/features/projects/dettol/DettolPage'), 'DettolPage');
const PeoplePage = page(() => import('@/features/projects/people/PeoplePage'), 'PeoplePage');
const PeoplePhotoPage = page(() => import('@/features/projects/people/PeoplePhotoPage'), 'PeoplePhotoPage');
const DahlPage = page(() => import('@/features/projects/dahl/DahlPages'), 'DahlPage');
const DahlPiecePage = page(() => import('@/features/projects/dahl/DahlPages'), 'DahlPiecePage');
const FeedTheFinsPage = page(() => import('@/features/projects/feed-the-fins/FeedTheFinsPage'), 'FeedTheFinsPage');
const MeTwicePage = page(() => import('@/features/projects/me-twice/MeTwicePages'), 'MeTwicePage');
const MeTwicePiecePage = page(() => import('@/features/projects/me-twice/MeTwicePages'), 'MeTwicePiecePage');
const NowPlayingPage = page(() => import('@/features/music/NowPlayingPage'), 'NowPlayingPage');
const AboutPage = page(() => import('@/features/about/AboutPage'), 'AboutPage');
const DesignerPage = page(() => import('@/features/designer/DesignerPage'), 'DesignerPage');
const NotFoundPage = page(() => import('@/features/not-found/NotFoundPage'), 'NotFoundPage');

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/branding', element: <BrandingPage /> },
  { path: '/branding/oasis', element: <OasisPage /> },
  { path: '/branding/scalebridge', element: <ScaleBridgePage /> },
  { path: '/illustrations', element: <IllustrationsPage /> },
  { path: '/illustrations/leap', element: <LeapPage /> },
  { path: '/illustrations/memento-mori', element: <MementoPage /> },
  { path: '/illustrations/welcome-to-the-jungle', element: <JunglePage /> },
  { path: '/advertising', element: <AdvertisingPage /> },
  { path: '/advertising/tanishq', element: <TanishqPage /> },
  { path: '/advertising/dettol', element: <DettolPage /> },
  { path: '/experimental', element: <ExperimentalPage /> },
  { path: '/experimental/people', element: <PeoplePage /> },
  { path: '/experimental/people/:photo', element: <PeoplePhotoPage /> },
  { path: '/experimental/dahl', element: <DahlPage /> },
  { path: '/experimental/dahl/:piece', element: <DahlPiecePage /> },
  { path: '/experimental/feed-the-fins', element: <FeedTheFinsPage /> },
  { path: '/experimental/me-twice', element: <MeTwicePage /> },
  { path: '/experimental/me-twice/:piece', element: <MeTwicePiecePage /> },
  { path: '/music', element: <NowPlayingPage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/designer-developer', element: <DesignerPage /> },
  { path: '*', element: <NotFoundPage /> },
];
