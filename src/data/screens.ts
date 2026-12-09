/**
 * App screenshots shown outside their case studies: on the home page and the
 * service pages. Each is imported here once, with alt text that says what the
 * screen shows, and ships as responsive WebP. They are light screens, so they
 * go in a `<LitWindow tone="lit">` (docs/theme.md).
 *
 * The files are copies of the ones under public/images/portfolio/, which the
 * case studies show at full size. The two `Web` screens are the same apps in a
 * desktop browser; a card shows one dimmed behind the phone (`.room-art-duo`).
 */
import type { ImageMetadata } from 'astro';
import automateItBoard from '../assets/images/screens/automate-it-board.png';
import automateItReview from '../assets/images/screens/automate-it-review.png';
import heyBibleAudiobook from '../assets/images/screens/hey-bible-audiobook.webp';
import heyBibleWeb from '../assets/images/screens/hey-bible-web.webp';
import olympiaSignIn from '../assets/images/screens/olympia-sign-in.png';
import olympiaWeb from '../assets/images/screens/olympia-web.webp';
import revitDataCenter from '../assets/images/screens/revit-data-center.webp';

export interface Screen {
  src: ImageMetadata;
  alt: string;
  /**
   * For a desktop screen shown behind a phone. 'whole' keeps the screen's full width in view,
   * for a list or table whose content sits at both edges; the default shows its middle.
   */
  fit?: 'whole';
}

export const screens = {
  automateItReview: {
    src: automateItReview,
    alt: "Automate It's review screen: a drafted LinkedIn post with its chart, and buttons to approve, comment, redo or skip it",
  },
  automateItBoard: {
    src: automateItBoard,
    alt: "Automate It's task board, with columns for upcoming, in progress, needs review and approved",
  },
  olympiaSignIn: {
    src: olympiaSignIn,
    alt: "The Olympia Fitness app's sign-in screen",
  },
  olympiaWeb: {
    src: olympiaWeb,
    alt: "The Olympia Fitness leaderboard in a desktop browser, with sample athletes ranked on one test",
    fit: 'whole' as const,
  },
  heyBibleAudiobook: {
    src: heyBibleAudiobook,
    alt: "The Hey Bible app's Audiobook, playing Psalm 23 under a picture of a shepherd and his sheep",
  },
  heyBibleWeb: {
    src: heyBibleWeb,
    alt: "Hey Bible in a desktop browser: a search for Psalms 23, with the passage below it",
  },
  revitDataCenter: {
    src: revitDataCenter,
    alt: "A finished data center in Revit's 3D view: rooms, doors and rows of server racks, drawn as a wireframe",
  },
} satisfies Record<string, Screen>;

/** A light screenshot under public/, used as it is. */
export interface PublicScreen {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** The Activity board of Supermog, our software factory. */
export const supermogActivity: PublicScreen = {
  src: '/images/blog/supermog-dash/activity.webp',
  width: 1440,
  height: 900,
  alt: "The Activity board of Supermog, our software factory: pull requests moving through Develop, QA and Release to Done, above the queues waiting behind them",
};
