/**
 * The Heroic Lofi scene each service is shown with. A service looks the same
 * in all three places it appears: on the home page, on /services and at the
 * top of its own page. The list is keyed by the slugs in services.ts, so a
 * service cannot be listed without a scene. ServiceArt.astro draws the cards;
 * ServicePage.astro draws the top of the page.
 */
import { sceneLoops, type SceneLoop } from './scene-loops';
import { scenes, type Scene } from './scenes';
import type { ServiceSlug } from './services';

export interface ServiceArt {
  scene: Scene;
  /** Which part of the scene to keep at the top of the service's page, as a CSS object-position. */
  position?: string;
  /** A loop of the scene, played at the top of the service's page on wide screens. */
  video: SceneLoop;
}

export const serviceArt: Record<ServiceSlug, ServiceArt> = {
  'full-stack': {
    scene: scenes.cityLights,
    position: '58% 40%',
    video: sceneLoops.cityLights,
  },
  automations: {
    scene: scenes.onCall,
    position: '78% 50%',
    video: sceneLoops.onCall,
  },
  factory: {
    scene: scenes.lair,
    // Far enough left in the frame that the Hero's hands clear the lede
    position: '36% 40%',
    video: sceneLoops.lair,
  },
  consulting: {
    scene: scenes.street,
    position: '70% 40%',
    video: sceneLoops.street,
  },
};
