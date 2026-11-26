import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';

import { useLightbox } from '@/app/providers/LightboxProvider';
import { ProjectLayout } from '@/components/layout/PageShell/PageShell';
import { SiteFooter } from '@/components/layout/SiteFooter/SiteFooter';
import { boxStyle, u } from '@/lib/units';
import { wobblyCircle } from '@/lib/wobble';
import { CONTENT_TOP, OVERVIEW_PATH, manifest, neighbours, photoPath, photos, project } from './data';
import styles from './PeoplePhotoPage.module.css';

/** Detail frames put the footer at y 2143. */
const CONTENT_BOTTOM = 2143;
/** Prev / next: two separate hand-drawn bubbles, right-aligned to the design's control. */
const PAGER_BUTTON = 76;
const PAGER_GAP = 40;
const BUBBLES = [wobblyCircle(40, 40, 34, 3, 2.2), wobblyCircle(40, 40, 34, 8, 2.2)];

function PagerBubble({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg className={`${styles.bubble} wiggle-on-hover`} viewBox="0 0 80 80" aria-hidden="true">
      <path d={BUBBLES[dir === 'prev' ? 0 : 1]} fill="currentColor" stroke="#000" strokeWidth="5" />
      <path
        d={dir === 'prev' ? 'M46 25 33 40l13 15' : 'M34 25l13 15-13 15'}
        fill="none"
        stroke="#000"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const at = (r: { x: number; y: number; w: number; h: number }, pad = 0) =>
  boxStyle({ x: r.x - pad, y: r.y - CONTENT_TOP - pad, w: r.w + 2 * pad, h: r.h + 2 * pad });

/** One photo: hand-lettered title, "< >" pager, polaroid with caption and year. */
export function PeoplePhotoPage() {
  const { photo: slug = '' } = useParams();
  const navigate = useNavigate();
  const { open } = useLightbox();
  const detail = manifest.details[slug];
  const meta = photos.find((p) => p.slug === slug);
  const { prev, next } = neighbours(slug);

  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return; // lightbox / menu open
      if (e.key === 'ArrowLeft') navigate(photoPath(prev));
      if (e.key === 'ArrowRight') navigate(photoPath(next));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detail, navigate, prev, next]);

  if (!detail || !meta) return <Navigate to={OVERVIEW_PATH} replace />;

  const { Title, layout: L } = detail;
  const inPolaroid = (r: typeof L.photo) =>
    boxStyle({ x: r.x - L.polaroid.x, y: r.y - L.polaroid.y, w: r.w, h: r.h });

  return (
    <ProjectLayout title={`${meta.caption} · ${project.title}`} back={{ to: OVERVIEW_PATH, label: project.title }}>
      <div className={styles.canvas} style={{ height: u(CONTENT_BOTTOM - CONTENT_TOP) }}>
        <h1 className={styles.title} style={{ ...at(L.title), color: detail.titleThemed ? 'var(--c-logo)' : '#000' }}>
          <Title width="100%" height="100%" aria-hidden="true" />
          <span className="sr-only">{meta.caption}</span>
        </h1>

        <nav
          className={styles.pager}
          style={at({
            x: L.control.x + L.control.w - (2 * PAGER_BUTTON + PAGER_GAP),
            y: L.control.y + (L.control.h - PAGER_BUTTON) / 2,
            w: 2 * PAGER_BUTTON + PAGER_GAP,
            h: PAGER_BUTTON,
          })}
          aria-label="Photos"
        >
          <Link to={photoPath(prev)} className={`${styles.pagerLink} wiggle-target`} aria-label="Previous photo">
            <PagerBubble dir="prev" />
          </Link>
          <Link to={photoPath(next)} className={`${styles.pagerLink} wiggle-target`} aria-label="Next photo">
            <PagerBubble dir="next" />
          </Link>
        </nav>

        <figure className={styles.polaroid} style={at(L.polaroid)}>
          <button
            type="button"
            className={styles.photoButton}
            style={inPolaroid(L.photo)}
            onClick={() => open({ src: detail.photo, alt: meta.caption })}
            aria-label={`Open photo: ${meta.caption}`}
          >
            <img className={styles.photo} src={detail.photo} alt={meta.caption} />
          </button>
          <figcaption>
            <img className={styles.caption} src={detail.captionSvg} alt={meta.caption} style={inPolaroid(L.caption)} />
            <img className={styles.caption} src={detail.yearSvg} alt={detail.year} style={inPolaroid(L.yearBox)} />
          </figcaption>
        </figure>
      </div>
      <SiteFooter variant="page" />
    </ProjectLayout>
  );
}
