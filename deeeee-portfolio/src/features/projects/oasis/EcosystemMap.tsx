import { useCallback, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

import { ecosystem } from '@/assets/projects/oasis/manifest';
import type { RingId } from '@/assets/projects/oasis/manifest';
import { boxStyle } from '@/lib/units';
import styles from './EcosystemMap.module.css';

const RING_BY_CODE: Record<string, RingId | null> = {
  '0': null,
  '1': 'outer',
  '2': 'middle',
  '3': 'inner',
};

const RING_LABELS: Record<RingId, string> = {
  outer:
    'Outer ring: delivery partners, transportation, manufacturers, competitors, social media and influencers',
  middle:
    'Middle ring: phytologists, local plant nurseries, horticulturists, weather API, professional botanists, gardening blogs and customer support',
  inner: 'Centre: Oasis',
};

/**
 * The stakeholder ecosystem map. Each ring is its own transparent layer; hovering a ring
 * raises it and greys the others out. Hit-testing uses the exported per-pixel ring map,
 * so the hover follows the real ring shapes rather than rectangles.
 */
export function EcosystemMap() {
  const [active, setActive] = useState<RingId | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const { box, layers, hit, hitStep } = ecosystem;

  const ringAt = useCallback(
    (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const scale = rect.width / box.w;
      const col = Math.floor((e.clientX - rect.left) / scale / hitStep);
      const row = Math.floor((e.clientY - rect.top) / scale / hitStep);
      return RING_BY_CODE[hit[row]?.[col] ?? '0'] ?? null;
    },
    [box.w, hit, hitStep],
  );

  return (
    <div
      ref={ref}
      className={styles.map}
      style={boxStyle(box)}
      data-active={active ?? undefined}
      data-cursor={active ? 'hover' : undefined}
      onPointerMove={(e) => e.pointerType === 'mouse' && setActive(ringAt(e))}
      onPointerLeave={() => setActive(null)}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse') {
          const ring = ringAt(e);
          setActive((cur) => (cur === ring ? null : ring));
        }
      }}
    >
      {layers.map((layer) => (
        <img
          key={layer.id}
          className={styles.layer}
          data-ring={layer.id}
          data-state={active === null ? 'idle' : active === layer.id ? 'raised' : 'dimmed'}
          src={layer.src}
          alt=""
          draggable={false}
          style={{ transformOrigin: `${layer.cx * 100}% ${layer.cy * 100}%` } as CSSProperties}
        />
      ))}
      <div className={styles.keyboard}>
        {layers.map((layer) => (
          <button
            key={layer.id}
            type="button"
            className="sr-only"
            onFocus={() => setActive(layer.id)}
            onBlur={() => setActive(null)}
          >
            {RING_LABELS[layer.id]}
          </button>
        ))}
      </div>
    </div>
  );
}
