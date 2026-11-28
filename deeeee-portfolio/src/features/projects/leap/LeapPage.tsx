import { Artboard } from '@/components/artboard/Artboard';
import { ImageButtons, Sprites } from '@/components/artboard/ArtLayers';
import { ProjectCard, ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { images, size, slices, sprites } from '@/assets/projects/leap/manifest';
import Title from '@/assets/projects/leap/title.svg?react';
import { categories, projects } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import styles from './LeapPage.module.css';

const project = projects.leap;
const back = categories[project.category];

/** Frame y where <main> starts (header 250 + the back row's collapsed 80px top margin);
 * page-background art is positioned relative to <main>. */
const MAIN_TOP = 330;
/** Card-local box of the kid hanging from the rod, and of their two (upside-down) eyes. */
const KID = { x: 309, y: 994, w: 136, h: 378 };
const EYES = [
  { x: 344.5, y: 1291, w: 13, h: 10 },
  { x: 393, y: 1289.5, w: 13, h: 10 },
];

export function LeapPage() {
  return (
    <ProjectLayout title={project.title} back={{ to: back.path, label: back.title }}>
      <div className={styles.title} style={boxStyle({ x: 224, y: 518 - MAIN_TOP, w: 954, h: 190 })}>
        <Title width="100%" height="100%" role="img" aria-label={project.title} />
      </div>
      <ProjectCard top={703} height={size.height - 100}>
        <Artboard
          size={size}
          slices={slices}
          description={
            <>
              <h1>Leap kindergarten report cards</h1>
              <p>Brand: Leap Early Years. Project: Holistic growth report card design. Scope: Illustration, layout and template designs for four grade levels.</p>
              <h2>Project objective</h2>
              <p>
                To design report cards that feel as warm as the classroom they describe. Four holistic growth reports, for
                Toddler, Nursery, K1 and K2, share one illustrated look, built with the founders to keep it child-centred
                and friendly for parents. Each grade has its own details, but they read as one family.
              </p>
              <h2>Design choices</h2>
              <p>
                Each report card is a trifold, so it’s easy to carry and nothing gets lost in a loose page. The
                illustrations are drawn to feel warm and friendly, and the cards use Leap’s brand colours so they sit
                naturally with the rest of the school’s world. The type is Neue Montreal, chosen to keep everything easy
                to read, clean and uncomplicated for parents.
              </p>
            </>
          }
        >
          <ImageButtons images={images} />
          <Sprites sprites={sprites} exclude={['trampoline', 'butterfly-1', 'butterfly-2']} />
          {/* Hover: the trampoline gets pressed down and springs back; the butterflies flap twice. */}
          <span className={`${styles.play} ${styles.trampoline}`} style={boxStyle(sprites.trampoline)} data-cursor="hover">
            <img src={sprites.trampoline.src} alt="" draggable={false} />
          </span>
          {(['butterfly-1', 'butterfly-2'] as const).map((name) => (
            <span key={name} className={`${styles.play} ${styles.butterfly}`} style={boxStyle(sprites[name])} data-cursor="hover">
              <img src={sprites[name].src} alt="" draggable={false} />
            </span>
          ))}
          {/* Hover the kid hanging from the bar: they blink twice. */}
          <span className={styles.kid} style={boxStyle(KID)} data-cursor="hover" aria-hidden="true" />
          {EYES.map((eye) => (
            <svg key={eye.x} className={styles.lid} style={boxStyle(eye)} viewBox="0 0 13 10" aria-hidden="true">
              <rect x="0" y="1.5" width="13" height="7" fill="#fff" />
              <path d="M1.8 7.2C3.6 3.4 9.4 3.4 11.2 7.2" fill="none" stroke="#010101" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ))}
        </Artboard>
      </ProjectCard>
    </ProjectLayout>
  );
}
