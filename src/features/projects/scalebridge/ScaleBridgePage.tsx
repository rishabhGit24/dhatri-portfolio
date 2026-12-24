import type { ReactNode } from 'react';

import businessCards from '@/assets/projects/scalebridge/business-cards.jpg';
import letterhead from '@/assets/projects/scalebridge/letterhead.jpg';
import stationery from '@/assets/projects/scalebridge/stationery.jpg';
import { ImageButton } from '@/components/artboard/ArtLayers';
import { ProjectCard, ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { categories, projects } from '@/content/catalog';
import { boxStyle, u } from '@/lib/units';
import { BrandDiagrams, Ellipses, LogoMark } from './drawings';
import { ink, type Ink } from './ink';
import styles from './ScaleBridgePage.module.css';

const project = projects.scalebridge;
const parent = categories[project.category];

/** Frame y of the card's top edge, and where the page body starts (below the back-link row). */
const CARD_TOP = 708;
/** The design comes in three parts; each part's elements are placed from its own top (card-local design px). */
const APPLICATIONS_TOP = 3173;
const ILLUSTRATIONS_TOP = 7000;
const CARD_HEIGHT = ILLUSTRATIONS_TOP + 3199;

/** The sticker's coloured area: runs down the middle of the inked outline (sticker-local design px). */
const STICKER_FILL =
  'M13.3 8.7L426.9 20.1L854 39.4L846.2 168.7L741.2 150.8L655.5 140.1L512.6 133L384 130.8L13.3 131.5Z';

const PHOTOS = [
  {
    full: businessCards,
    alt: 'ScaleBridge business cards for the founders',
    x: 25.7,
    y: 979.3,
    w: 1225,
    h: 917,
  },
  { full: letterhead, alt: 'ScaleBridge letterhead', x: 12.8, y: 1903, w: 1253, h: 1037 },
  {
    full: stationery,
    alt: 'ScaleBridge envelope, letterhead and cards',
    x: 25.7,
    y: 2946,
    w: 1225,
    h: 818,
  },
];

/** Text set from the design: x and y are the left edge and the top of the letters. */
function Text({
  x,
  y,
  size,
  pitch = size * 1.3,
  bold,
  center,
  children,
}: {
  x: number;
  y: number;
  size: number;
  /** Line spacing (design px). */
  pitch?: number;
  bold?: boolean;
  /** Centre the lines on x. */
  center?: boolean;
  children: ReactNode;
}) {
  return (
    <p
      className={styles.text}
      data-bold={bold || undefined}
      data-center={center || undefined}
      style={{
        left: u(x),
        top: u(y - pitch / 2 + size / 3),
        fontSize: u(size),
        lineHeight: u(pitch),
      }}
    >
      {children}
    </p>
  );
}

function Drawn({
  piece,
  colour = '#000',
  className,
}: {
  piece: Ink;
  colour?: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      style={boxStyle(piece)}
      viewBox={`0 0 ${piece.w} ${piece.h}`}
      aria-hidden="true"
    >
      <path d={piece.d} fill={colour} />
    </svg>
  );
}

/** Squiggly arrows wiggle on hover, as on every project page. */
function Arrow({ piece, mirror, x, y }: { piece: Ink; mirror?: boolean; x?: number; y?: number }) {
  return (
    <span
      className="wiggle-target"
      style={boxStyle({ x: x ?? piece.x, y: y ?? piece.y, w: piece.w, h: piece.h })}
      data-cursor="hover"
    >
      <svg
        className={`${styles.arrow} wiggle-on-hover`}
        viewBox={`0 0 ${piece.w} ${piece.h}`}
        aria-hidden="true"
      >
        <path
          d={piece.d}
          fill="#231f20"
          transform={mirror ? `translate(${piece.w} 0) scale(-1 1)` : undefined}
        />
      </svg>
    </span>
  );
}

const VALUES = [
  { tone: 'black', y: 36.4, words: ['Sharp contrast', 'Versatility'] },
  { tone: 'purple', y: 159.3, words: ['Trust', 'Modernity'] },
  { tone: 'white', y: 283.3, words: ['Simplicity', 'Clarity'] },
] as const;

/** ScaleBridge [Logo & Branding]: logo, concept, values, stationery and brand illustrations. */
export function ScaleBridgePage() {
  return (
    <ProjectLayout title={project.label} back={{ to: parent.path, label: parent.title }}>
      <div className={styles.stage}>
        <ProjectCard top={CARD_TOP} height={CARD_HEIGHT}>
          <div className={styles.sheet} style={{ height: u(920) }} />
          <div className={styles.sheet} style={{ height: u(904) }} />
          <div className={styles.sheet} style={{ height: u(887) }} />
          <Drawn piece={ink.wordmark} colour="#0c100e" />
          <h2 className="sr-only">ScaleBridge</h2>

          <Text x={87.7} y={1043.4} size={24}>
            <strong>Brand -</strong> ScaleBridge
          </Text>
          <Text x={411} y={1037} size={24}>
            <strong>Project-</strong> Logo and Brand identity
          </Text>
          <Text x={877} y={1035.5} size={24} pitch={32}>
            <strong>Scope-</strong> Brand identity, Logo,
            <br />
            Letterhead, Brand illustrations
          </Text>
          <span
            className={styles.dot}
            data-tone="black"
            style={boxStyle({ x: 195.2, y: 1190.4, w: 52.4, h: 52.4 })}
          />
          <span
            className={styles.dot}
            data-tone="purple"
            style={boxStyle({ x: 613.2, y: 1190.4, w: 52.4, h: 52.4 })}
          />
          <span
            className={styles.dot}
            data-tone="white"
            style={boxStyle({ x: 1005.5, y: 1190.4, w: 52.4, h: 52.4 })}
          />

          <Text x={86} y={1414} size={24} pitch={32} bold>
            About
            <br />
            the brand
          </Text>
          <Drawn piece={ink.underAbout} />
          <Text x={296} y={1417.5} size={20.6} pitch={26.8}>
            ScaleBridge is a finance transformation firm for micro,
            <br />
            small and medium enterprises. They redesign finance operations,
            <br />
            from book closure to forecasting, building lean frameworks that simplify complexity
            <br />
            and delivering boardroom-ready insights in weeks, not months.
          </Text>

          <div className={styles.concept} style={boxStyle({ x: 9.6, y: 1620.5, w: 1257, h: 325 })}>
            <Text x={89.5} y={57} size={24} bold>
              Concept
            </Text>
            <Text x={87} y={166} size={24.7} pitch={32}>
              Since they talk about lean transformation, I took the idea of a suspension bridge: a
              structure
              <br />
              that carries a lot with very little. I paired it with the idea of many roads leading
              to one, so the lines
              <br />
              fan out from a single point, as cables on a bridge and as paths that all arrive in the
              same place.
            </Text>
            <Ellipses />
          </div>

          <Text x={87.7} y={2127.4} size={24} bold>
            Logo
          </Text>
          <Drawn piece={ink.underLogo} />
          <Arrow piece={ink.arrowLogo} />
          <LogoMark box={{ x: 98.4, y: 2394.7, w: 1080.6, h: 328 }} />
          {/* The same wordmark again, a touch smaller under the logo. */}
          <Drawn
            piece={{ ...ink.wordmark, x: 97.5, y: 2779.6, w: ink.wordmark.w, h: ink.wordmark.h }}
            colour="#0c100e"
            className={styles.logoWord}
          />

          <div className={styles.part} style={{ top: u(APPLICATIONS_TOP) }}>
            {VALUES.map(({ tone, y, words }) => (
              <div
                key={tone}
                className={styles.value}
                data-tone={tone}
                style={boxStyle({ x: 8.5, y, w: 1257.5, h: 104.8 })}
              >
                <span>{words[0]}</span>
                <span>{words[1]}</span>
              </div>
            ))}
            <Text x={96.2} y={600.8} size={24} bold>
              Beyond the logo
            </Text>
            <Drawn piece={ink.underBeyond} />
            <Text x={96.2} y={688.5} size={20.6}>
              I also designed business cards for the founders, a letterhead, and a set of
              minimalistic illustrations for the brand to use.
            </Text>
            <Arrow piece={ink.arrowBeyond} />
            {PHOTOS.map((p) => (
              <div key={p.full}>
                <img
                  className={styles.photo}
                  src={p.full}
                  alt={p.alt}
                  style={boxStyle(p)}
                  loading="lazy"
                  draggable={false}
                />
                <ImageButton image={p} />
              </div>
            ))}
          </div>

          <div className={styles.part} style={{ top: u(ILLUSTRATIONS_TOP) }}>
            <Text x={108.5} y={115.5} size={24} bold>
              Brand Illustrations
            </Text>
            <Drawn piece={ink.underIllustrations} />
            <Text x={108.5} y={203.1} size={20.6} pitch={27}>
              Four simple diagrams for the brand to use across decks and documents. Each is built
              from circles and lines,
              <br />
              with one purple circle marking the point that matters, the same idea as the logo,
              where many roads lead to one.
            </Text>
            <Arrow piece={ink.arrowBeyond} mirror x={573} y={264} />
            <BrandDiagrams />
            <Text x={934.3} y={803.9} size={25}>
              Faster book closure
            </Text>
            <Text x={878.8} y={1441} size={24.8}>
              Insightful management reporting
            </Text>
            <Text x={878.8} y={2057} size={21.7}>
              Process re-engineering for efficiency
            </Text>
            <Text x={1038} y={2700.4} size={22} pitch={26} center>
              GCC (Global Capability Centre)
              <br />
              and Growth Support
            </Text>
          </div>
        </ProjectCard>

        {/* Title sticker, as on the Oasis page: the fill follows the theme, the ink stays black. */}
        <h1
          className={styles.sticker}
          style={boxStyle({
            ...ink.stickerInk,
            x: ink.stickerInk.x + 80,
            y: ink.stickerInk.y + CARD_TOP - 430,
          })}
        >
          <span className="sr-only">{project.label}</span>
          <svg viewBox={`0 0 ${ink.stickerInk.w} ${ink.stickerInk.h}`} aria-hidden="true">
            <path className={styles.stickerFill} d={STICKER_FILL} />
            <path d={ink.stickerInk.d} fill="#1a1718" />
          </svg>
        </h1>
      </div>
    </ProjectLayout>
  );
}
