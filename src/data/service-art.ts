/**
 * The Heroic Lofi scene each service is shown with. A service looks the same
 * in all three places it appears: on the home page, on /services and at the
 * top of its own page. The list is keyed by the slugs in services.ts, so a
 * service cannot be listed without a scene. ServiceArt.astro draws the cards;
 * ServicePage.astro draws the top of the page.
 */
import { scenes, type Scene } from './scenes';
import type { ServiceSlug } from './services';

export interface ServiceArt {
  scene: Scene;
  /** Which part of the scene to keep at the top of the service's page, as a CSS object-position. */
  position?: string;
  /** A loop of the scene under public/, with its first frame, played at the top of the service's page on wide screens. */
  video?: { src: string; poster: string };
}

export const serviceArt: Record<ServiceSlug, ServiceArt> = {
  automations: {
    scene: scenes.onCall,
    position: '78% 50%',
  },
  'full-stack': {
    scene: scenes.cityLights,
    position: '58% 40%',
  },
  factory: {
    scene: scenes.lair,
    position: '45% 40%',
    video: { src: '/videos/heroic-lofi-lair-loop.mp4', poster: '/images/blog/heroic-lofi-lair.jpg' },
  },
  consulting: {
    scene: scenes.street,
    position: '70% 40%',
  },
};
