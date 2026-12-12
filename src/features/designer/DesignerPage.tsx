import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import designerMoss from '@/assets/designer/designer-moss.webp';
import designerPink from '@/assets/designer/designer-pink.webp';
import developerMoss from '@/assets/designer/developer-moss.webp';
import developerPink from '@/assets/designer/developer-pink.webp';
import { useSettings } from '@/app/providers/SettingsProvider';
import { NightPage } from '@/components/layout/NightPage/NightPage';
import { FollowEyes } from '@/components/ui/FollowEyes/FollowEyes';
import { Drawn } from '@/features/about/Drawn';
import { drawn } from '@/features/about/lettering';
import styles from './DesignerPage.module.css';

const MAIN_Y = 250;
const CARD = { x: 81, y: 543 };
const HEADING_COLOUR = '#fdf6ed';
const EYE_WHITE = '#f6f4ee';
const RISHABH_GITHUB = 'https://github.com/rishabhGit24';
const RISHABH_LINKEDIN = 'https://www.linkedin.com/in/rishabh-bharadwaj-r/';
/** Rishabh's intro is longer than the design's placeholder: his arrow and drawing sit this much lower, and the card grows with them. */
const DEV_SHIFT = 110;

/* Character drawings (tools/figma-export/extract_page_characters.py): own px, see-through eyes. */
const DESIGNER = {
  size: { width: 636, height: 721 },
  pupils: [
    { cx: 250.7, cy: 248.8, rx: 19.5, ry: 29.5 },
    { cx: 421.8, cy: 251.7, rx: 22.5, ry: 32.5 },
  ],
  eyes: [
    { x: 165, y: 89, w: 169, h: 255 },
    { x: 340, y: 80, w: 157, h: 247 },
  ],
  blush: [
    { cx: 240, cy: 386, rx: 28, ry: 13 },
    { cx: 426, cy: 380, rx: 26, ry: 13 },
  ],
} as const;
const DEVELOPER = {
  size: { width: 693, height: 834 },
  pupils: [
    { cx: 277.5, cy: 181.9, rx: 22.5, ry: 27.5 },
    { cx: 462.2, cy: 181.8, rx: 22, ry: 27.5 },
  ],
  eyes: [
    { x: 177, y: 122, w: 184, h: 145 },
    { x: 383, y: 103, w: 180, h: 142 },
  ],
  blush: [
    { cx: 272, cy: 352, rx: 34, ry: 15 },
    { cx: 478, cy: 346, rx: 34, ry: 15 },
  ],
} as const;

/** How long Dhatri blushes after someone clicks her name in Rishabh's intro. */
const BLUSH_MS = 3000;
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

/**
 * Click her name: scroll to her and blush for 3 s. The blush stops early as soon as the visitor
 * scrolls on their own (wheel, touch, keys, or any scroll once the smooth scroll has landed).
 */
function useNameBlush(targetId: string) {
  const [on, setOn] = useState(false);
  const cleanup = useRef<() => void>(() => undefined);
  useEffect(() => () => cleanup.current(), []);

  const onClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      cleanup.current();
      const target = document.getElementById(targetId);
      if (!target) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setOn(true);

      let landed = false;
      const land = () => {
        landed = true;
      };
      const stop = () => {
        setOn(false);
        cleanup.current();
      };
      const onScroll = () => landed && stop();
      const onKey = (k: KeyboardEvent) => SCROLL_KEYS.has(k.key) && stop();
      const timer = window.setTimeout(stop, BLUSH_MS);
      // Browsers without `scrollend`: count the smooth scroll as landed after a second.
      const landTimer = 'onscrollend' in window ? 0 : globalThis.setTimeout(land, 1000);
      window.addEventListener('scrollend', land, { once: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('wheel', stop, { passive: true });
      window.addEventListener('touchmove', stop, { passive: true });
      window.addEventListener('keydown', onKey);
      cleanup.current = () => {
        window.clearTimeout(timer);
        window.clearTimeout(landTimer);
        window.removeEventListener('scrollend', land);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('wheel', stop);
        window.removeEventListener('touchmove', stop);
        window.removeEventListener('keydown', onKey);
        cleanup.current = () => undefined;
      };
    },
    [targetId],
  );
  return { blushing: on, onClick };
}

/** Designer & Developer (design frame 1440x3538; card at 81, 543). Pink accessories on Jam and Grape, green on Moss. */
export function DesignerPage() {
  const { theme } = useSettings();
  const moss = theme === 'moss';
  const dhatri = useNameBlush('dhatri');
  return (
    <NightPage
      title="Designer & Developer"
      cardTop={CARD.y}
      cardHeight={2768 + DEV_SHIFT}
      card="white"
      heading={
        <h1 className={styles.heading}>
          <Drawn piece={drawn.pencil} dy={MAIN_Y} colour={HEADING_COLOUR} />
          <Drawn piece={drawn.designerHeading} dy={MAIN_Y} colour={HEADING_COLOUR} />
          <span className="sr-only">Designer &amp; Developer’s page</span>
        </h1>
      }
    >
      <section aria-labelledby="designer-title">
        <h2 id="designer-title" className={styles.title} data-who="designer">
          Dhatri. Held the pencil.
        </h2>
        <div className={styles.text} data-col="left">
          <p>
            I designed this entire website, start to finish. It opens
            <br />
            on a home page where I’m drawn by hand,
            <br />
            standing very still while every idea leaves my head
            <br />
            as a thread and lands on a project.
          </p>
          <p>
            The menu is a pill. The mail, phone and
            <br />
            headphone icons are drawn by hand too,
            <br />
            so nothing here came from an icon folder.
          </p>
          <p>
            I art directed every page to look hand-made
            <br />
            on purpose: wobbly lines, deadpan titles, and
            <br />
            nothing that resembles a template.
            <br />
            The colours are Moss, Jam and Grape,
            <br />
            swapped by one click, each with its own text
            <br />
            and accent set, so nothing becomes unreadable.
          </p>
        </div>
        <div className={styles.text} data-col="right">
          <p>
            The type is my own handwriting, turned into the
            <br />
            site’s font, so everything on here was technically
            <br />
            written by me. Every page sits on a 12-column grid
            <br />
            in Figma, from the case studies to the
            <br />
            photo pages. It’s the only orderly thing here.
          </p>
          <p>
            There’s a custom cursor, and a toggle to turn it off,
            <br />
            for people who disagree with it.
          </p>
          <p data-gap="wide">
            My top 5 songs live in a favourite tunes section.
            <br />
            They’ve been waiting for this. They’re on five iPods,
            <br />
            each with a click wheel I drew by hand.
            <br />
            Press play. They’ll take it from there.
          </p>
        </div>
        <Drawn piece={drawn.arrowUp} dx={CARD.x} dy={CARD.y} colour="#231f20" />
        <FollowEyes
          src={moss ? designerMoss : designerPink}
          alt="Dhatri, drawn by hand"
          size={DESIGNER.size}
          box={{ x: 126, y: 836, w: 358 }}
          pupils={[...DESIGNER.pupils]}
          eyes={[...DESIGNER.eyes]}
          blush={[...DESIGNER.blush]}
          id="dhatri"
          blushing={dhatri.blushing}
          eyeWhite={EYE_WHITE}
          pupilColour="#000"
        />
      </section>

      <section aria-labelledby="developer-title">
        <h2 id="developer-title" className={styles.title} data-who="developer">
          Rishabh. Between code and dreams
        </h2>
        <div className={styles.text} data-col="left" data-who="developer">
          <p>
            I build things. Sometimes they’re applications, sometimes they’re systems that talk to
            other systems, and sometimes they’re ideas that probably started a little too
            ambitiously. I’m a software engineer by profession, but I’ve always been more interested
            in what technology can actually do than just how it works.
          </p>
          <p>
            Most of my time is spent somewhere between writing code, breaking things, fixing them,
            and wondering if there’s a better way to build it.
          </p>
          <p>
            I like my projects to have a reason to exist.{' '}
            <a
              className={styles.link}
              href={RISHABH_GITHUB}
              target="_blank"
              rel="noopener noreferrer"
            >
              AMAR
            </a>
            ,{' '}
            <a
              className={styles.link}
              href={RISHABH_GITHUB}
              target="_blank"
              rel="noopener noreferrer"
            >
              NurtureNest
            </a>{' '}
            and the rest began as problems I wanted to solve, not technologies I wanted to try. I
            graduated in Information Science and Engineering in 2025, work as a software engineer at{' '}
            <a
              className={styles.link}
              href={RISHABH_LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
            >
              SpeakUp
            </a>
            , and lately I’ve been exploring AI and multi-agent systems: ways to make software do
            more than follow instructions.
          </p>
        </div>
        <div className={styles.text} data-col="right" data-who="developer">
          <p>
            On this site, I’m the one who didn’t hold the pencil.{' '}
            <a className={styles.link} href="#dhatri" onClick={dhatri.onClick}>
              Dhatri
            </a>{' '}
            drew every wobbly line; my job was to make a browser respect them. That meant tracing
            her handwriting into vectors, teaching eyes to follow your cursor, and a long
            negotiation with a pair of boots that kept getting cut off. Every line is hers. Any bugs
            are mine.
          </p>
          <p>
            I have a thing for well-made suits, elegant watches, ambitious ideas and the occasional
            unnecessary deep dive into something I could have Googled in five minutes.
          </p>
          <p>
            I believe good engineering is more than getting something to run. It’s making it
            reliable, making it useful, and caring enough about the little details that most people
            will never notice.
          </p>
          <p>Anyway, that’s me. Still building.</p>
        </div>
        <Drawn piece={drawn.arrowBack} dx={CARD.x} dy={CARD.y - DEV_SHIFT} colour="#231f20" />
        <FollowEyes
          src={moss ? developerMoss : developerPink}
          alt="Rishabh, drawn by hand"
          size={DEVELOPER.size}
          box={{ x: 746, y: 2236 + DEV_SHIFT, w: 389 }}
          pupils={[...DEVELOPER.pupils]}
          eyes={[...DEVELOPER.eyes]}
          blush={[...DEVELOPER.blush]}
          eyeWhite={EYE_WHITE}
          pupilColour="#221f20"
        />
      </section>
    </NightPage>
  );
}
