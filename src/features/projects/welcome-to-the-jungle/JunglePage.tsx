import * as manifest from '@/assets/projects/welcome-to-the-jungle/manifest';
import stars from '@/assets/projects/welcome-to-the-jungle/stars.svg';
import title from '@/assets/projects/welcome-to-the-jungle/title.svg';
import { categories, projects } from '@/content/catalog';
import { boxStyle } from '@/lib/units';
import { MAIN_TOP, SeriesDetail } from '../dahl/series';
import styles from './JunglePage.module.css';
import { useJungleMusic } from './useJungleMusic';

const project = projects['welcome-to-the-jungle'];
const parent = categories[project.category];

/** The card's inner top-left on the frame; everything inside the card is placed from here (design px). */
const CARD = { x: 86, y: 544 };
const TITLE = { x: 723.1 - CARD.x, y: 642 - CARD.y, w: 604.9, h: 113.9 };
/** Frame position: the big star pokes out over the card's border, so it sits above the card. */
const STARS = { x: 956.2, y: 4881.5 - MAIN_TOP, w: 409.3, h: 367.4 };

/** Welcome to the jungle, Dad (design frame 1440x5295): the comic on the left, title and text beside it. */
export function JunglePage() {
  useJungleMusic();
  return (
    <SeriesDetail
      title={project.title}
      back={{ to: parent.path, label: parent.title }}
      manifest={manifest}
      beforeCard={
        <img
          className={styles.stars}
          src={stars}
          alt=""
          draggable={false}
          style={boxStyle(STARS)}
        />
      }
    >
      <h1 className={styles.title} style={boxStyle(TITLE)}>
        <img
          src={title}
          alt={`${project.title}. 2026, comic, personal project`}
          draggable={false}
        />
      </h1>
      <div className={styles.text}>
        <p>
          A comic about the night my Dad and I went to a
          <br />
          Guns N' Roses concert, made as a present for him.
          <br />
          I mixed real places into the drawings: my own room,
          <br />
          my table and the concert venue are all photos,
          <br />
          with hand-drawn characters dropped into them.
        </p>
        <p>
          It starts with the tour announcement, a very expensive
          <br />
          ticket page and one phone call to Appa that ended
          <br />
          in a yes. Then it's a flight, matching band tees and
          <br />
          one very loud welcome to the jungle!
        </p>
      </div>
    </SeriesDetail>
  );
}
