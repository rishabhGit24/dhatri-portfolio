import type { CSSProperties } from 'react';

import { ImageButton, ImageButtons, Sprite } from '@/components/artboard/ArtLayers';
import { Artboard } from '@/components/artboard/Artboard';
import { ProjectCard, ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { arrows, bubbleTemplates, bubbles } from '@/assets/projects/dettol/extras';
import { ball, pumps } from '@/assets/projects/dettol/hover';
import { images, size, slices } from '@/assets/projects/dettol/manifest';
import TitleSticker from '@/assets/projects/dettol/title.svg?react';
import { categories, projects } from '@/content/catalog';
import { boxStyle, u } from '@/lib/units';
import { BubbleField } from './BubbleField';
import styles from './DettolPage.module.css';

const project = projects.dettol;
const back = categories[project.category];

/** Design y of <main>'s box: header (250) + the back row's top margin (80), which collapses into main. */
const MAIN_TOP = 330;
const FOOTER_ROW = 100;

/** Images with their own hover layers (the rest are plain lightbox buttons). */
const ANIMATED = ['hands', 'social-1', 'social-2', 'social-3', 'banner'];
const SOCIAL = ['social-1', 'social-2', 'social-3'] as const;
/** The like heart in every post image (same template), as fractions of the image. */
const HEART = { x: 35 / 804, y: 1049 / 1272, w: 48 / 804, h: 43 / 1272 };
const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

const pct = (v: number) => `${(v * 100).toFixed(3)}%`;

function Heart({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="1.5 2.5 21 19.4" aria-hidden="true">
      <path d={HEART_PATH} />
    </svg>
  );
}

export function DettolPage() {
  return (
    <ProjectLayout title={project.title} back={{ to: back.path, label: back.title }}>
      <h1 className={styles.title} style={boxStyle({ x: 357, y: 535 - MAIN_TOP, w: 744, h: 156 })}>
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
                Brand: Dettol. Project: Dettol handwash spec campaign. Scope: campaign idea, copy,
                advertising, illustration, layout.
              </p>
              <h2>Magazine ads</h2>
              <p>
                Three everyday moments in a child’s day; eating lunch, playing and sleeping. Simple
                hand-drawn illustrations, with a crayon-textured green outline around the hands that
                stands for Dettol’s green shield of protection. The copy speaks to parents, turning
                handwashing into an everyday act of love and care.
              </p>
              <h2>Social series</h2>
              <p>
                Three posts told only through speech bubbles, a playful dialogue between a child and
                a parent. The child’s voice is bold and energetic, and the parent’s reply is set in
                a lighter weight, calm and quietly proud. It shows handwashing as a habit they
                share.
              </p>
              <h2>Poster</h2>
              <p>
                A simple line-drawn hand, the way a child would draw it, with one honest question:
                “I look clean but... am I really?” It nudges viewers to rethink surface-level
                cleanliness and closes with #TrustTheGreenShield.
              </p>
              <h2>Website banner</h2>
              <p>
                Dettol’s signature green and white, with outline illustrations of the liquid hand
                wash bottles and a green fill that stands for the soap inside. A clear line, “Your
                first line of defence starts here,” and a simple “Learn more” button keep it clean
                and on-brand.
              </p>
              <h2>Metro panel</h2>
              <p>
                A bold but tender, type-led panel: snacking, drawing, high-fives, hugs. It reminds
                parents that everything starts with hands, and closes with #PowerInYourHands.
              </p>
            </>
          }
        >
          <ImageButtons images={images} exclude={ANIMATED} />

          {/* Ball: its empty interior gets a soft tint. */}
          <ImageButton image={images.hands} className={styles.ballHost}>
            <span
              className={styles.ballTint}
              style={boxStyle(
                { x: ball.x - images.hands.x, y: ball.y - images.hands.y, w: ball.w, h: ball.h },
                { '--mask': `url(${ball.mask})` } as CSSProperties,
              )}
            />
          </ImageButton>

          {/* Posts: a double-tap heart pops over the post and the like button turns red. */}
          {SOCIAL.map((name) => (
            <ImageButton key={name} image={images[name]} className={styles.post}>
              <Heart className={styles.bigHeart} />
              <Heart
                className={styles.likeHeart}
                style={{ left: pct(HEART.x), top: pct(HEART.y), width: pct(HEART.w), height: pct(HEART.h) }}
              />
            </ImageButton>
          ))}

          {/* Banner: every pump gets pressed and a drop of handwash comes out of the nozzle. */}
          <ImageButton image={images.banner} className={styles.banner}>
            {pumps.map((pump, i) => (
              <span key={pump.src} style={{ '--i': i, '--press': u(pump.h * 0.16), '--drop': u(Math.max(8, pump.w * 0.07)) } as CSSProperties}>
                <img className={styles.pump} src={pump.src} alt="" draggable={false} style={boxStyle(pump)} />
                <svg className={styles.drop} viewBox="0 0 10 14" style={{ left: u(pump.nozzle.x), top: u(pump.nozzle.y) }} aria-hidden="true">
                  <path d="M5 .5C3.6 3.4 1 6.2 1 9a4 4 0 0 0 8 0C9 6.2 6.4 3.4 5 .5Z" />
                </svg>
              </span>
            ))}
          </ImageButton>
          {arrows.map((arrow) => (
            <Sprite key={arrow.src} sprite={arrow} />
          ))}
          <BubbleField
            templates={bubbleTemplates}
            bubbles={bubbles}
            width={size.width}
            height={size.height}
          />
        </Artboard>
      </ProjectCard>
    </ProjectLayout>
  );
}
