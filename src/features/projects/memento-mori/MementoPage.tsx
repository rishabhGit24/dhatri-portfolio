import { ProjectLayout, ProjectCard } from '@/components/layout/PageShell/PageShell';
import { Artboard } from '@/components/artboard/Artboard';
import { ImageButtons, Sprites } from '@/components/artboard/ArtLayers';
import { images, size, slices, sprites } from '@/assets/projects/memento-mori/manifest';
import { categories, projects } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import styles from './MementoPage.module.css';

const project = projects['memento-mori'];
const back = categories[project.category];

/** Download buttons sit under each poster, flush right (PRD #12). */
const downloads = [
  { image: images.portrait, file: 'it-all-ends-phone.jpg', label: 'Download phone wallpaper' },
  { image: images.desktop, file: 'it-all-ends-desktop.jpg', label: 'Download desktop wallpaper' },
];

export function MementoPage() {
  return (
    <ProjectLayout title={project.title} back={{ to: back.path, label: back.title }}>
      <ProjectCard top={538} height={size.height}>
        <Artboard
          size={size}
          slices={slices}
          description={
            <>
              <h1>Memento mori, with fish</h1>
              <p>2025 · Personal project</p>
              <p>
                Memento mori is the old idea that everything ends, and that remembering it makes you pay closer
                attention to what’s in front of you. For this wallpaper set, I chose a sardine tin because in the end we
                all end up enclosed. “It all ends.” is hand-lettered in heavy black type around the open tin, so a big
                idea arrives as something small, a little funny and slightly uncomfortable.
              </p>
              <p>
                The pink fish, the pull-tab and the green background keep it bright, and the set comes in portrait for
                phones and landscape for desktops.
              </p>
            </>
          }
        >
          <ImageButtons images={images} />
          <Sprites sprites={sprites} />
          {/* Erased from the artwork and set live (Satoshi Bold 24, as in the design). */}
          <p className={styles.label} style={boxStyle({ x: 319, y: 1330, w: 220, h: 24 })}>
            Desktop version
          </p>
          {downloads.map(({ image, file, label }) => (
            <div
              key={file}
              className={styles.download}
              style={boxStyle({ x: image.x, y: image.y + image.h + 14, w: image.w })}
            >
              <a className={`${styles.iconLink} wiggle-on-hover`} href={image.full} download={file} aria-label={label} title={label}>
                <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3.5c.2 4.6.1 9.3-.1 13.9M6.6 12.4c1.8 1.7 3.6 3.4 5.3 5.2 1.8-1.9 3.7-3.6 5.6-5.3M4.5 20.6c5-.4 10-.4 15 .1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          ))}
        </Artboard>
      </ProjectCard>
    </ProjectLayout>
  );
}
