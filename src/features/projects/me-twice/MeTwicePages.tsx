import { Navigate, useParams } from 'react-router-dom';

import { ProjectLayout } from '@/components/layout/PageShell/PageShell';
import * as meditating from '@/assets/projects/me-twice/meditating/manifest';
import heading from '@/assets/projects/me-twice/overview/heading.png';
import tileMeditating from '@/assets/projects/me-twice/overview/tile-meditating.webp';
import tileStanding from '@/assets/projects/me-twice/overview/tile-standing.webp';
import * as standing from '@/assets/projects/me-twice/standing/manifest';
import { categories, projects } from '@/content/catalog';
import { BackgroundHeading, SeriesCard, SeriesDetail, SeriesTile } from '../dahl/series';

const project = projects['me-twice'];
const parent = categories[project.category];

const pieces = {
  meditating: {
    manifest: meditating,
    tile: tileMeditating,
    alt: 'Self-portrait seated cross-legged with a halo',
    box: { x: 54, y: 151, w: 537, h: 407 },
    description: (
      <>
        <h1>Me, twice</h1>
        <p>2024 · Personal project</p>
        <p>
          Another self-portrait, this time attempting to look considerably more at peace with the world. Seated,
          cross-legged, and accompanied by a halo for reasons that remain unclear.
        </p>
        <p>
          A rough, hand-drawn exploration of character, expression, and the occasional illusion of having my life
          together.
        </p>
      </>
    ),
  },
  standing: {
    manifest: standing,
    tile: tileStanding,
    alt: 'Self-portrait standing with hands on hips',
    box: { x: 675, y: 151, w: 537, h: 407 },
    description: (
      <>
        <h1>Me, twice</h1>
        <p>2024 · Personal project</p>
        <p>
          A loosely illustrated self-portrait, captured in a moment of standing around and looking relatively composed.
          Drawn in a deliberately rough, expressive style, with exaggerated colours, loose lines, and very little concern
          for precision.
        </p>
        <p>An exercise in self-representation, minus the pressure to make it look particularly polished.</p>
      </>
    ),
  },
} as const;

type PieceSlug = keyof typeof pieces;
const isPiece = (s: string | undefined): s is PieceSlug => s !== undefined && s in pieces;

export function MeTwicePage() {
  return (
    <ProjectLayout title={project.title} back={{ to: parent.path, label: parent.title }}>
      <BackgroundHeading mask={heading} box={{ x: 619, y: 426, w: 234, h: 77 }} label={project.title} />
      <SeriesCard height={609}>
        {(Object.keys(pieces) as PieceSlug[]).map((slug) => (
          <SeriesTile
            key={slug}
            to={`${project.path}/${slug}`}
            image={pieces[slug].tile}
            alt={pieces[slug].alt}
            box={pieces[slug].box}
            radius={58}
          />
        ))}
      </SeriesCard>
    </ProjectLayout>
  );
}

export function MeTwicePiecePage() {
  const { piece } = useParams();
  if (!isPiece(piece)) return <Navigate to={project.path} replace />;
  const p = pieces[piece];
  return (
    <SeriesDetail
      title={project.title}
      back={{ to: project.path, label: project.title }}
      manifest={p.manifest}
      description={p.description}
    />
  );
}
