import { ImageButtons, Sprite } from '@/components/artboard/ArtLayers';
import { Artboard } from '@/components/artboard/Artboard';
import { ProjectCard, ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { arrows, heroSprite } from '@/assets/projects/tanishq/extras';
import { images, size, slices } from '@/assets/projects/tanishq/manifest';
import TitleSticker from '@/assets/projects/tanishq/title.svg?react';
import { categories, projects } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import styles from './TanishqPage.module.css';

const project = projects.tanishq;
const back = categories[project.category];

/** Design y of <main>'s box: header (250) + the back row's top margin (80), which collapses into main. */
const MAIN_TOP = 330;
const FOOTER_ROW = 100;

export function TanishqPage() {
  return (
    <ProjectLayout title={project.title} back={{ to: back.path, label: back.title }}>
      <h1 className={styles.title} style={boxStyle({ x: 489, y: 537 - MAIN_TOP, w: 478, h: 154 })}>
        <TitleSticker className={styles.titleSvg} aria-hidden="true" />
        <span className="sr-only">{project.title}</span>
      </h1>

      <ProjectCard top={703} height={size.height - FOOTER_ROW} className={styles.card}>
        <Artboard
          size={size}
          slices={slices}
          description={
            <>
              <p>
                Brand: Tanishq. Project: Tanishq ad concept. Scope: concept, layout and ad design.
              </p>
              <h2>Project objective</h2>
              <p>
                To design a scalable ad layout for Tanishq that keeps the jewellery as the hero and
                carries one look across formats. Each concept sets a single piece in its own scene,
                one of rock and moss and one of sage silk, so the jewellery feels at home in a
                setting, not just placed on a backdrop. The layout is built to resize from square to
                story to banner without losing its balance.
              </p>
              <h2>Jewellery used</h2>
              <h2>Rough sketches</h2>
              <p>
                Annotated layouts: a Tata product, logo, header, CTA, sage silk or rocky moss
                backdrop, jewellery, offers.
              </p>
              <h2>Final creatives</h2>
            </>
          }
        >
          {/* Page colour behind the hero's rounded top corners (the card has no top outline here). */}
          <span
            className={styles.heroBackdrop}
            style={boxStyle({ x: 0, y: 0, w: size.width, h: 140 })}
          />
          <img
            className={styles.hero}
            src={heroSprite.src}
            alt=""
            style={boxStyle(heroSprite)}
            draggable={false}
          />
          <ImageButtons images={images} />
          {arrows.map((arrow) => (
            <Sprite key={arrow.src} sprite={arrow} />
          ))}
        </Artboard>
      </ProjectCard>
    </ProjectLayout>
  );
}
