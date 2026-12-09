/**
 * The scenes from the Heroic Lofi set that the site uses.
 *
 * Each scene is imported here once and nowhere else. To replace a master,
 * overwrite the file under src/assets/images/scenes/ with one of the same
 * name: every page that shows the scene picks it up. Add a scene by copying
 * it into that folder and listing it here with alt text that says what the
 * picture shows.
 *
 * The masters are the 2x upscales (2560x1440, 16:9). astro:assets cuts each
 * one down to SCENE_WIDTHS, so give every scene a `sizes` that matches how
 * wide it is drawn and a phone never downloads the large file.
 */
import type { ImageMetadata } from 'astro';
import coffee from '../assets/images/scenes/02-coffee.jpg';
import cityLights from '../assets/images/scenes/04-city-lights.jpg';
import lair from '../assets/images/scenes/06-lair.jpg';
import waiting from '../assets/images/scenes/11-waiting.jpg';
import alley from '../assets/images/scenes/12-alley.jpg';
import street from '../assets/images/scenes/13-street.jpg';
import sideQuest from '../assets/images/scenes/16-side-quest.jpg';
import dawn from '../assets/images/scenes/20-dawn.jpg';

export interface Scene {
  src: ImageMetadata;
  alt: string;
}

export const scenes = {
  coffee: {
    src: coffee,
    alt: 'A gold laptop and a steaming mug of coffee on a rooftop ledge, under a full moon over the city',
  },
  cityLights: {
    src: cityLights,
    alt: 'The Hero and his sidekick in a green suit working on gold laptops at a window over the lit towers of the city',
  },
  lair: {
    src: lair,
    alt: 'The Hero typing at a desk in front of a wall of monitors, with Claudius the lobster beside him',
  },
  waiting: {
    src: waiting,
    alt: 'Claudius the lobster sitting with his eyes closed on a rooftop walkway, while the Hero leans on the railing beside a gold laptop under a full moon',
  },
  alley: {
    src: alley,
    alt: 'The Hero and Claudia the lobster on a fire escape in a brick alley, reading a gold laptop under a purple neon sign',
  },
  street: {
    src: street,
    alt: 'Neo in a long black coat under a street lamp on a rainy street at night, with the Hero beside him holding a gold laptop',
  },
  sideQuest: {
    src: sideQuest,
    alt: 'Neo sitting cross-legged on a rooftop beside a gold laptop and Claudius the lobster, under a moonlit billboard for @workingdevshero',
  },
  dawn: {
    src: dawn,
    alt: 'The Hero on a rooftop with his laptop under a full moon, as the sky turns gold over the city',
  },
} satisfies Record<string, Scene>;

/** Widths a scene is offered at. Ones wider than the master are skipped. */
export const SCENE_WIDTHS = [480, 640, 960, 1280, 1920, 2560];
