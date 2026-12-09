/**
 * App screenshots shown outside their case studies: on the home page and the
 * service pages. Each is imported here once, with alt text that says what the
 * screen shows, and ships as responsive WebP. They are light screens, so they
 * go in a `<LitWindow tone="lit">` (docs/theme.md).
 *
 * The files are copies of the ones under public/images/portfolio/, which the
 * case studies show at full size.
 */
import type { ImageMetadata } from 'astro';
import automateItBoard from '../assets/images/screens/automate-it-board.png';
import automateItReview from '../assets/images/screens/automate-it-review.png';
import heyBibleFeed from '../assets/images/screens/hey-bible-feed.webp';
import olympiaSignIn from '../assets/images/screens/olympia-sign-in.png';

export interface Screen {
  src: ImageMetadata;
  alt: string;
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
  heyBibleFeed: {
    src: heyBibleFeed,
    alt: "The Hey Bible app's feed: a verse a reader shared, with the picture made from it",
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
