import heading from '@/assets/projects/feed-the-fins/heading.png';
import * as manifest from '@/assets/projects/feed-the-fins/manifest';
import { categories, projects } from '@/content/catalog';
import { BackgroundHeading, SeriesDetail } from '../dahl/series';

const project = projects['feed-the-fins'];
const parent = categories[project.category];

export function FeedTheFinsPage() {
  return (
    <SeriesDetail
      title={project.title}
      back={{ to: parent.path, label: parent.title }}
      manifest={manifest}
      beforeCard={<BackgroundHeading mask={heading} box={{ x: 535, y: 440, w: 369, h: 73 }} label={project.title} />}
      description={
        <>
          <h2>Feed the fins</h2>
          <p>
            Two fish spot each other from their separate tanks. One has fish food, while the other has none. Unhappy
            with this arrangement, the hungry fish decides to take matters into its own fins and jumps into the other
            fish’s tank. What follows is an unexpected change of residence, a shared meal, and two considerably happier
            fish.
          </p>
          <p>
            A small study in fish behaviour, questionable boundaries, and the importance of having snacks. Feed the Fins!
          </p>
        </>
      }
    />
  );
}
