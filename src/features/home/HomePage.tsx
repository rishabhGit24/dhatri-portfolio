import { useEffect, useLayoutEffect, useState } from 'react';
import type { CSSProperties } from 'react';

import { useSettings } from '@/app/providers/SettingsProvider';
import type { Theme } from '@/app/providers/SettingsProvider';
import artGrape from '@/assets/home/art-grape.webp';
import artJam from '@/assets/home/art-jam.webp';
import artMoss from '@/assets/home/art-moss.webp';
import bootsGrape from '@/assets/home/boots-grape.webp';
import bootsJam from '@/assets/home/boots-jam.webp';
import bootsMoss from '@/assets/home/boots-moss.webp';
import dettolThumb from '@/assets/thumbs/dettol-home.jpg';
import leapThumb from '@/assets/thumbs/leap-home.jpg';
import oasisThumb from '@/assets/thumbs/oasis-home.jpg';
import scalebridgeThumb from '@/assets/thumbs/scalebridge-home.jpg';
import tanishqThumb from '@/assets/thumbs/tanishq-home.jpg';
import { SiteCredit, SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader/SiteHeader';
import { ProjectTile } from '@/components/ui/ProjectTile/ProjectTile';
import { projects } from '@/content/catalog';
import type { ProjectSlug } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import { Girl } from './Girl';
import { BOOTS_BOX } from './bootsBox';
import { ART_BOX, HOME_SIZE, homeLayouts, scaleBridgeThread } from './layout';
import { scaleBridgeString } from './scaleBridgeString';
import styles from './HomePage.module.css';

const ART: Record<Theme, string> = { grape: artGrape, jam: artJam, moss: artMoss };
/** The art band stops at the girl's ankles; the soles of her boots continue below it. */
const BOOTS: Record<Theme, string> = { grape: bootsGrape, jam: bootsJam, moss: bootsMoss };
const THUMBS: Partial<Record<ProjectSlug, string>> = {
  scalebridge: scalebridgeThumb,
  oasis: oasisThumb,
  tanishq: tanishqThumb,
  dettol: dettolThumb,
  leap: leapThumb,
};
const HOME_LABELS: Partial<Record<ProjectSlug, string>> = {
  oasis: 'Oasis [Branding]',
  tanishq: 'Tanishq Advert',
  dettol: 'Dettol Spec Campaign',
  leap: 'Leap Kindergarten Report card Design',
};

/** Scale that fits the whole 1440x1350 frame inside the viewport (the landing page never scrolls). */
function useFitScale() {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const update = () => {
      const { clientWidth: w, clientHeight: h } = document.documentElement;
      setScale(Math.min(w / HOME_SIZE.width, h / HOME_SIZE.height));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return scale;
}

export function HomePage() {
  const { theme } = useSettings();
  const layout = homeLayouts[theme];
  const thread = scaleBridgeThread[theme];
  const scale = useFitScale();

  useEffect(() => {
    document.title = 'deeeee. · Dhatri N Prasad';
    const root = document.documentElement;
    root.classList.add('no-scroll');
    return () => root.classList.remove('no-scroll');
  }, []);

  return (
    <div className={styles.viewport}>
      <div
        className={styles.canvas}
        style={{ '--u': `${scale}px`, width: HOME_SIZE.width * scale, height: HOME_SIZE.height * scale } as CSSProperties}
      >
        <SiteHeader sticky={false} />
        <main>
          <h1 className="sr-only">deeeee. — portfolio of Dhatri N Prasad</h1>
          <img className={styles.art} src={ART[theme]} alt="" style={boxStyle(ART_BOX)} draggable={false} />
          <img className={styles.art} src={BOOTS[theme]} alt="" style={boxStyle(BOOTS_BOX[theme])} draggable={false} />
          <svg
            className={styles.art}
            style={boxStyle({ x: 0, y: 0, w: HOME_SIZE.width, h: HOME_SIZE.height })}
            viewBox={`0 0 ${HOME_SIZE.width} ${HOME_SIZE.height}`}
            aria-hidden="true"
          >
            <path
              d={scaleBridgeString}
              transform={`translate(${thread.shift.join(' ')})`}
              fill="none"
              stroke={thread.colour}
              strokeWidth={5.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Girl layout={layout} />
          <ul className={styles.tiles} aria-label="Featured work">
            {layout.tiles.map(({ slug, rect, label }) => {
              const project = projects[slug];
              return (
                <li key={slug} style={boxStyle(rect)}>
                  <ProjectTile
                    to={project.path}
                    image={THUMBS[slug]!}
                    alt={project.title}
                    width={rect.w}
                    height={rect.h}
                    radius={0}
                    dimOnHover={false}
                    label={{ text: HOME_LABELS[slug] ?? project.label, x: label.dx, y: label.dy, size: label.size, rotate: label.rotate }}
                  />
                </li>
              );
            })}
          </ul>
        </main>
        <div className={styles.footer}>
          <SiteFooter variant="page" />
          <SiteCredit className={styles.credit} />
        </div>
      </div>
    </div>
  );
}
