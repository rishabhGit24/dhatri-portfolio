import { Navigate, useParams } from 'react-router-dom';

import { ProjectLayout } from '@/components/layout/PageShell/PageShell';
import heading from '@/assets/projects/dahl/overview/heading.png';
import tilePeach from '@/assets/projects/dahl/overview/tile-peach.webp';
import tileRain from '@/assets/projects/dahl/overview/tile-rain.webp';
import * as peach from '@/assets/projects/dahl/peach/manifest';
import * as rain from '@/assets/projects/dahl/rain/manifest';
import { categories, projects } from '@/content/catalog';
import { BackgroundHeading, SeriesCard, SeriesDetail, SeriesTile } from './series';

const project = projects.dahl;
const parent = categories[project.category];

const pieces = {
  peach: {
    manifest: peach,
    tile: tilePeach,
    alt: 'James and the giant peach meeting the sharks',
    box: { x: 65, y: 70, w: 362, h: 543 },
    description: (
      <>
        <h1>Dahl, slightly damp</h1>
        <p>2025 · Personal project</p>
        <p>
          A scene lifted out of the book; James and the Giant Peach by Roald Dahl, and painted in water colour and ink.
        </p>
        <p>
          James and his insect friends set off across the ocean on the giant peach and meet their first real danger:
          sharks. The colour comes back, with a bright peach, blue water and a swarm of fins, and the world is suddenly
          much bigger than he is.
        </p>
      </>
    ),
  },
  rain: {
    manifest: rain,
    tile: tileRain,
    alt: 'James standing alone in the rain',
    box: { x: 476, y: 70, w: 723, h: 543 },
    description: (
      <>
        <h1>Dahl, slightly damp</h1>
        <p>2025 · Personal project</p>
        <p>
          A scene lifted out of the book; James and the Giant Peach by Roald Dahl, and painted in water colour and ink.
        </p>
        <p>
          James has just lost his parents. He stands in the rain with his small case, packed to be sent to the aunts he
          doesn’t like, with luggage piled up on both sides and no one left to carry it. The grey washes and thin lines of
          rain keep it quiet and heavy.
        </p>
      </>
    ),
  },
} as const;

type PieceSlug = keyof typeof pieces;
const isPiece = (s: string | undefined): s is PieceSlug => s !== undefined && s in pieces;

/** Series overview: both paintings, each opening its own page. */
export function DahlPage() {
  return (
    <ProjectLayout title={project.title} back={{ to: parent.path, label: parent.title }}>
      <BackgroundHeading mask={heading} box={{ x: 450, y: 434, w: 480, h: 74 }} label={project.title} />
      <SeriesCard height={609}>
        {(Object.keys(pieces) as PieceSlug[]).map((slug) => (
          <SeriesTile
            key={slug}
            to={`${project.path}/${slug}`}
            image={pieces[slug].tile}
            alt={pieces[slug].alt}
            box={pieces[slug].box}
          />
        ))}
      </SeriesCard>
    </ProjectLayout>
  );
}

export function DahlPiecePage() {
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
