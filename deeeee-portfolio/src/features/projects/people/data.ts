import { manifest } from '@/assets/projects/people/manifest';
import { categories, projects } from '@/content/catalog';

export const project = projects.people;
export const parent = categories[project.category];
export const OVERVIEW_PATH = project.path;
export const photoPath = (slug: string) => `${OVERVIEW_PATH}/${slug}`;

/** Frame y where the back-link row ends; layouts below are measured from here. */
export const CONTENT_TOP = 430;

export const photos = manifest.overview;
export const slugs = photos.map((p) => p.slug);

export function neighbours(slug: string) {
  const i = slugs.indexOf(slug);
  const n = slugs.length;
  return { prev: slugs[(i - 1 + n) % n], next: slugs[(i + 1) % n] };
}

export { manifest };
