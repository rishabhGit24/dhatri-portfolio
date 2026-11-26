import { Link } from 'react-router-dom';

import { ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { boxStyle, u } from '@/lib/units';
import { CONTENT_TOP, manifest, parent, photoPath, photos, project } from './data';
import styles from './PeoplePage.module.css';

/** Overview grid ends where the footer starts in the Figma frame (4760). */
const GRID_BOTTOM = 4760;

const Underline = () => (
  <svg className={styles.underline} viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
    <path d="M3 8.5c32-2.8 66-3.6 99-2.6 31 .9 63 1.6 95-.6" />
  </svg>
);

/** People, mostly [and a cat] — polaroid grid; each polaroid lifts and underlines its caption. */
export function PeoplePage() {
  const { Svg: Heading, box: hb } = manifest.heading;
  return (
    <ProjectLayout title={project.title} back={{ to: parent.path, label: parent.title }}>
      <div className={styles.canvas} style={{ height: u(GRID_BOTTOM - CONTENT_TOP) }}>
        <h1 className={styles.heading} style={boxStyle({ ...hb, y: hb.y - CONTENT_TOP })}>
          <Heading width="100%" height="100%" aria-hidden="true" />
          <span className="sr-only">{project.title}</span>
        </h1>
        <ul className={styles.grid}>
          {photos.map((p) => (
            <li key={p.slug}>
              <Link
                to={photoPath(p.slug)}
                className={`${styles.polaroid} lift-on-hover`}
                style={boxStyle({ ...p.frame, y: p.frame.y - CONTENT_TOP })}
              >
                <img
                  className={styles.photo}
                  src={p.thumb}
                  alt=""
                  loading="lazy"
                  style={boxStyle({ ...p.photo, x: p.photo.x - p.frame.x, y: p.photo.y - p.frame.y })}
                />
                <span
                  className={styles.caption}
                  style={boxStyle({ ...p.captionBox, x: p.captionBox.x - p.frame.x, y: p.captionBox.y - p.frame.y })}
                >
                  <img src={p.captionSvg} alt={p.caption} width="100%" height="100%" />
                  <Underline />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <SiteFooter variant="page" />
    </ProjectLayout>
  );
}
