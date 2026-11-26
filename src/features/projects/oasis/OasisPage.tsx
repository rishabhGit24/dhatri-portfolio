import type { CSSProperties } from 'react';

import { Artboard } from '@/components/artboard/Artboard';
import { ImageButtons, Sprite } from '@/components/artboard/ArtLayers';
import { ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { HoverLabel } from '@/components/ui/HoverLabel/HoverLabel';
import {
  arrows,
  brochure,
  flowers,
  icons,
  images,
  link,
  origin,
  size,
  slices,
  sticker,
} from '@/assets/projects/oasis/manifest';
import { categories, projects } from '@/content/catalog';
import { boxStyle, u } from '@/lib/units';
import { EcosystemMap } from './EcosystemMap';
import styles from './OasisPage.module.css';

const project = projects.oasis;
const back = categories[project.category];

/** Frame y where the shared back-link row ends; the stage below starts here. */
const STAGE_TOP = 430;
/** The footer tab in the frame (inside the card, over the closing hill). */
const FOOTER = { x: 80, y: 18584, w: 1279 };
const FRAME_BOTTOM = 18690;
const BROCHURE_URL = 'https://heyzine.com/flip-book/165bdf1f59.html';

/** Small alternating tilt so the icon labels feel hand-placed. */
const tilt = (i: number) => [-3, 2, -1.5, 3, -2][i % 5];

function Description() {
  return (
    <>
      <h1>Oasis - Plant parenthood</h1>
      <p>
        Brand: Oasis. Project: Oasis plant parenthood application &amp; service. Scope: Brand
        identity, Application, Research &amp; Strategy.
      </p>
      <h2>Project objective</h2>
      <p>
        Making plant care easy is the guiding principle behind every part of Oasis. Whether you’re
        growing your first succulent or an indoor jungle, plant care shouldn’t feel like a guessing
        game. It should feel natural, not intimidating. Your own little green escape, because when
        your environment flourishes, so do you.
      </p>
      <h2>Points of inquiry</h2>
      <ul>
        <li>
          Disorganization: “My care schedule is all over the place … I keep forgetting stuff.”
        </li>
        <li>Personalised care: “I always end up picking the wrong plant for my lifestyle.”</li>
        <li>Motivation: “There’s so much conflicting advice online, I don’t know who to trust.”</li>
        <li>Info overload: “I’m ordering pots and tools from five different places.”</li>
      </ul>
      <h2>Ecosystem map</h2>
      <h2>User persona</h2>
      <p>
        Kurtis, 32, graphic designer — the plant enthusiast. Has a large plant collection, wants to
        keep track of it and finds it hard to remember each plant’s needs during busy weeks.
        Comfortable with apps that are simple and straightforward.
      </p>
      <h2>Logo</h2>
      <p>
        The Oasis logo grew like the plants it champions. It brings together two ideas: the flower,
        for growth, transformation and quiet strength, and the oasis, a safe, nourishing pause in
        life’s chaos. Olive Drab, Cornsilk and Cedar carry the earthy calm.
      </p>
      <h2>Icons &amp; illustrations</h2>
      <h2>Brand applications</h2>
      <p>
        Oasis’s visual identity across digital, print and physical touch points, from posters and
        packaging to social media and in-app screens. From a tiny icon to a large standee, every
        detail aims to evoke a green escape: calm, sincere and delightfully human.
      </p>
      <h2>Packaging</h2>
      <p>Seed packaging, the garden party kit and plant pot packaging.</p>
    </>
  );
}

export function OasisPage() {
  return (
    <ProjectLayout title={project.title} back={{ to: back.path, label: back.title }}>
      <div className={styles.stage} style={{ height: u(FRAME_BOTTOM - STAGE_TOP) }}>
        {/* Title sticker: fill follows the theme, ink stays black. */}
        <div
          className={styles.sticker}
          style={boxStyle({ x: sticker.x, y: sticker.y - STAGE_TOP, w: sticker.w, h: sticker.h }, {
            '--mask': `url(${sticker.fill})`,
          } as CSSProperties)}
        >
          <span className={styles.stickerFill} />
          <img className={styles.stickerInk} src={sticker.ink} alt="" draggable={false} />
        </div>

        <div className={styles.board} style={{ left: u(origin.x), top: u(origin.y - STAGE_TOP) }}>
          <Artboard size={size} slices={slices} description={<Description />}>
            <ImageButtons images={images} />

            {flowers.map((f) => (
              <Sprite key={f.src} sprite={f} angle={7} />
            ))}

            {Object.entries(arrows).map(([name, a]) => (
              <Sprite key={name} sprite={a} />
            ))}

            <EcosystemMap />

            {icons.map((icon, i) => (
              <span
                key={`${icon.name}-${i}`}
                className={`label-host ${styles.icon}`}
                style={boxStyle(icon)}
                tabIndex={0}
                role="img"
                aria-label={icon.name}
                data-cursor="hover"
              >
                <HoverLabel
                  text={icon.name}
                  x={icon.w / 2}
                  y={-44}
                  align="center"
                  rotate={tilt(i)}
                  size={24}
                />
              </span>
            ))}

            {/* The two ovals re-draw themselves, stroke by stroke, while the link area is hovered. */}
            <div className={styles.brochure} style={boxStyle(brochure.box)}>
              <svg
                className={styles.ovals}
                viewBox={`0 0 ${brochure.box.w} ${brochure.box.h}`}
                stroke={brochure.stroke}
                strokeWidth={brochure.strokeWidth}
                aria-hidden="true"
              >
                {brochure.paths.map((d, i) => (
                  <path key={i} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />
                ))}
              </svg>
              <a
                className={styles.link}
                style={boxStyle({ ...link, x: link.x - brochure.box.x, y: link.y - brochure.box.y })}
                href={BROCHURE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sr-only">Read the full Oasis brand book (opens in a new tab)</span>
              </a>
            </div>
            <img className={styles.pointer} src={brochure.pointer.src} alt="" style={boxStyle(brochure.pointer)} draggable={false} />
          </Artboard>
        </div>

        <div
          className={styles.footer}
          style={{ left: u(FOOTER.x), top: u(FOOTER.y - STAGE_TOP), width: u(FOOTER.w) }}
        >
          <SiteFooter variant="card-end" />
        </div>
      </div>
    </ProjectLayout>
  );
}
