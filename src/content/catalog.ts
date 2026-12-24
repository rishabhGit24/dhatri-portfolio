/**
 * Site map. Level 1 = home, level 2 = category overview, level 3 = project detail.
 * Adding a project: add an entry here, a page under src/features/projects/<slug>/,
 * and a route in src/app/routes.tsx.
 */
export type CategoryId = 'branding' | 'illustrations' | 'advertising' | 'experimental';

export interface Category {
  id: CategoryId;
  title: string;
  path: string;
}

export const categories: Record<CategoryId, Category> = {
  branding: { id: 'branding', title: 'Branding', path: '/branding' },
  illustrations: { id: 'illustrations', title: 'Illustrations', path: '/illustrations' },
  advertising: { id: 'advertising', title: 'Advertising', path: '/advertising' },
  experimental: { id: 'experimental', title: 'Experimental', path: '/experimental' },
};

export const categoryOrder: CategoryId[] = ['branding', 'illustrations', 'advertising', 'experimental'];

export type ProjectSlug =
  | 'oasis'
  | 'scalebridge'
  | 'leap'
  | 'memento-mori'
  | 'welcome-to-the-jungle'
  | 'tanishq'
  | 'dettol'
  | 'people'
  | 'dahl'
  | 'feed-the-fins'
  | 'me-twice';

export interface Project {
  slug: ProjectSlug;
  category: CategoryId;
  title: string;
  /** Text of the black hover sticker. */
  label: string;
  path: string;
}

const project = (slug: ProjectSlug, category: CategoryId, title: string, label: string): Project => ({
  slug,
  category,
  title,
  label,
  path: `${categories[category].path}/${slug}`,
});

export const projects: Record<ProjectSlug, Project> = {
  oasis: project('oasis', 'branding', 'Oasis - Plant parenthood', 'Oasis [Branding]'),
  scalebridge: project('scalebridge', 'branding', 'ScaleBridge', 'ScaleBridge [Logo & Branding]'),
  leap: project('leap', 'illustrations', 'Leap kindergarten report cards', 'Leap Kindergarten Report card Design'),
  'memento-mori': project('memento-mori', 'illustrations', 'Memento mori, with fish', 'Memento mori, with fish'),
  'welcome-to-the-jungle': project(
    'welcome-to-the-jungle',
    'illustrations',
    'Welcome to the jungle, Dad',
    'Welcome to the jungle, Dad',
  ),
  tanishq: project('tanishq', 'advertising', 'Tanishq ad concept', 'Tanishq Ad Concept'),
  dettol: project('dettol', 'advertising', 'Dettol spec Campaign', 'Dettol Spec Campaign'),
  people: project('people', 'experimental', 'People, mostly [and a cat]', 'People, mostly [and a cat]'),
  dahl: project('dahl', 'experimental', 'Dahl, slightly damp', 'Dahl, slightly damp'),
  'feed-the-fins': project('feed-the-fins', 'experimental', 'Feed the fins', 'Feed the fins'),
  'me-twice': project('me-twice', 'experimental', 'Me, twice', 'Me, twice'),
};
