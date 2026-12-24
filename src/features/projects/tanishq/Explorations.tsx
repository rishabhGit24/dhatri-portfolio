import type { ReactNode } from 'react';

import image1 from '@/assets/projects/tanishq/image-sketch-1.jpg';
import image2 from '@/assets/projects/tanishq/image-sketch-2.jpg';
import type { Sketch } from '@/assets/projects/tanishq/sketches';
import { sketch1, sketch2 } from '@/assets/projects/tanishq/sketches';
import { ImageButton, Sprite } from '@/components/artboard/ArtLayers';
import { u } from '@/lib/units';
import styles from './Explorations.module.css';

const LINE = 32;

/** Text placed from the design: x is the left edge (or centre), y the top of the capitals (card-local design px). */
function Text({
  as: Tag = 'p',
  x,
  y,
  center,
  children,
}: {
  as?: 'p' | 'h2';
  x: number;
  y: number;
  center?: boolean;
  children: ReactNode;
}) {
  const size = Tag === 'h2' ? 32 : 24;
  return (
    <Tag
      className={styles.text}
      data-center={center || undefined}
      style={{
        left: u(x),
        top: u(y - LINE / 2 + size * 0.35),
        fontSize: u(size),
        lineHeight: u(LINE),
      }}
    >
      {children}
    </Tag>
  );
}

/** An annotated sketch: arrows wiggle; the logo, jewellery and offers enlarge; a click opens it in full. */
function AnnotatedSketch({ sketch, full, alt }: { sketch: Sketch; full: string; alt: string }) {
  const { src, ...box } = sketch.base;
  return (
    <>
      <ImageButton image={{ ...box, full, alt }}>
        <img className={styles.base} src={src} alt="" loading="lazy" draggable={false} />
        {sketch.parts.map((part) => (
          <img
            key={part.src}
            className={styles.part}
            src={part.src}
            alt=""
            loading="lazy"
            draggable={false}
            style={{
              left: u(part.x - box.x),
              top: u(part.y - box.y),
              width: u(part.w),
              height: u(part.h),
            }}
          />
        ))}
      </ImageButton>
      {sketch.arrows.map((arrow) => (
        <Sprite key={arrow.src} sprite={arrow} />
      ))}
    </>
  );
}

/** The two explorations: how each ad got to its final idea, with the annotated layout. */
export function Explorations() {
  return (
    <>
      <Text as="h2" x={50} y={3875}>
        Exploration 1: Sage silk cloth laid out
      </Text>
      <Text x={50} y={3946}>
        I started with the simplest idea, a sage silk cloth laid out with the jewellery on top.
        <br />
        It looked clean and calm, but it was flat. With everything on one plane, the pieces sat on
        the cloth without
        <br />
        any depth or dimension, so they didn't feel special.
      </Text>
      <Text as="h2" x={50} y={4078}>
        Final idea: A darker backdrop and an elevated platform
      </Text>
      <Text x={50} y={4149}>
        I kept the same silk cloth idea but made the backdrop much darker and placed the jewellery
        on an
        <br />
        elevated platform. This contrast gave the scene depth, and the jewellery stood out against
        it straight away.
        <br />
        The silk still carries the softness, while the darker tone lets the pieces take over the
        frame.
      </Text>
      <AnnotatedSketch sketch={sketch1} full={image1} alt="Annotated sketch, sage silk backdrop" />
      <Text x={912} y={4390}>
        Logo
      </Text>
      <Text x={193} y={4593}>
        CTA
      </Text>
      <Text x={958} y={4652} center>
        Sage silk
        <br />
        backdrop
      </Text>
      <Text x={889} y={4867}>
        Jewellery
      </Text>
      <Text x={511} y={5112}>
        Offers
      </Text>

      <Text as="h2" x={51} y={5210}>
        Exploration 2: beach and water
      </Text>
      <Text x={51} y={5281}>
        The first backdrop was beachy, with water. It looked nice as a scene, but it was too busy.
        <br />
        Sand, water and light all competed with the jewellery, and the pieces got lost in it.
      </Text>
      <Text as="h2" x={51} y={5392}>
        Round two: rocks and a maroon backdrop
      </Text>
      <Text x={51} y={5463}>
        I decided to switch it up. I've hardly seen rocks, or darker backgrounds like maroon and
        brown,
        <br />
        used for jewellery, so it felt like a fresher direction. I added depth and dimension in
        Photoshop
        <br />
        by putting a maroon backdrop behind the scene, instead of repeating the same rock in the
        background.
        <br />
        The jewellery sits directly on the rock, so it feels placed in the setting and not just laid
        on a backdrop.
      </Text>
      <AnnotatedSketch
        sketch={sketch2}
        full={image2}
        alt="Annotated sketch, rocky moss background"
      />
      <Text x={656} y={5708}>
        Logo
      </Text>
      <Text x={218} y={5972}>
        Header
      </Text>
      <Text x={93} y={6030}>
        Rocky moss
        <br />
        background
      </Text>
      <Text x={217} y={6278}>
        Jewellery
      </Text>
      <Text x={593} y={6567}>
        Offers
      </Text>
    </>
  );
}
