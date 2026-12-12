import resumeMoss from '@/assets/about/resume-moss.png';
import resumePink from '@/assets/about/resume-pink.png';
import { useSettings } from '@/app/providers/SettingsProvider';
import { NightPage } from '@/components/layout/NightPage/NightPage';
import { boxStyle } from '@/lib/units';
import { Drawn } from './Drawn';
import { drawn } from './lettering';
import styles from './AboutPage.module.css';

/** Frame y where the page body starts (below the 250 high header). */
const MAIN_Y = 250;
const CARD_TOP = 543;
const RESUME = { pink: resumePink, moss: resumeMoss };
/** Her résumé, served from public/ (opens in a new tab). */
const RESUME_HREF = '/dhatri-n-prasad-resume.pdf';

/** About me (design frame 1440x1645; card at 81, 543). */
export function AboutPage() {
  const { theme } = useSettings();
  return (
    <NightPage
      title="About me"
      cardTop={CARD_TOP}
      cardHeight={1012}
      card="paper"
      heading={
        <h1 className={styles.heading}>
          <Drawn piece={drawn.aboutHeading} dy={MAIN_Y} colour="#f6f4ee" />
          <span className="sr-only">About me</span>
        </h1>
      }
    >
      <h2 className={styles.title}>Hey there! I’m Dhatri.</h2>
      <div className={styles.text}>
        <p>
          I make minimalistic things that are a little bit weird, and somehow they work. I’m
          obsessed with colour, have a
          <br />
          sharp eye for illustration, and spend a lot of time building integrated branding systems
          that tell a story across every
          <br />
          little detail. I like my designs clean, my concepts thoughtful, and my visuals just a
          little offbeat.
          <br />
          Whether it’s a campaign, poster, or digital interface, I want people to feel something
          when they see my work,
          <br />
          even if they can’t quite explain why. That’s usually a good sign.
        </p>
        <p>
          I think the magic lives in the quieter details. A crayon scribble. An awkward margin that
          somehow works.
          <br />
          Weird little edges that have no business working as well as they do. I’m always
          experimenting, questioning, and
          <br />
          looking for ways to make design not just look good, but mean something. I like things with
          character,
          <br />a little curiosity, and occasionally, no particular explanation.
        </p>
      </div>
      <a
        className={styles.resume}
        href={RESUME_HREF}
        target="_blank"
        rel="noopener noreferrer"
        style={boxStyle({ x: 42.4, y: 602.4, w: 343.6, h: 104.9 })}
      >
        <img src={RESUME[theme === 'moss' ? 'moss' : 'pink']} alt="Resume" />
      </a>
    </NightPage>
  );
}
