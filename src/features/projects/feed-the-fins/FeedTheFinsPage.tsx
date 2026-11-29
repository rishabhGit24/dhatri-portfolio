import type { CSSProperties } from 'react';

import heading from '@/assets/projects/feed-the-fins/heading.png';
import * as manifest from '@/assets/projects/feed-the-fins/manifest';
import { categories, projects } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import { BackgroundHeading, SeriesDetail } from '../dahl/series';
import styles from './FeedTheFinsPage.module.css';

const project = projects['feed-the-fins'];
const parent = categories[project.category];

/** The Figma frame export has no copy under the comic, so the title and text are drawn here (design px). */
const TITLE_BOX = { x: 44, y: 939, w: 369, h: 73 };
const mask = { maskImage: `url(${heading})`, WebkitMaskImage: `url(${heading})` } as CSSProperties;

export function FeedTheFinsPage() {
  return (
    <SeriesDetail
      title={project.title}
      back={{ to: parent.path, label: parent.title }}
      manifest={manifest}
      beforeCard={<BackgroundHeading mask={heading} box={{ x: 535, y: 440, w: 369, h: 73 }} label={project.title} />}
    >
      <h2 className={styles.title} style={boxStyle(TITLE_BOX, mask)}>
        <span className="sr-only">Feed the fins</span>
      </h2>
      <div className={styles.text}>
        <p>
          Two fish spot each other from their separate tanks. One has fish food, while the other has none.
          <br />
          Unhappy with this arrangement, the hungry fish decides to take matters into its own fins and jumps
          <br />
          into the other fish’s tank. What follows is an unexpected change of residence, a shared meal,
          <br />
          and two considerably happier fish.
        </p>
        <p>
          A small study in fish behaviour, questionable boundaries, and the importance of having snacks.
          <br />
          <strong>Feed the Fins!</strong>
        </p>
      </div>
    </SeriesDetail>
  );
}
