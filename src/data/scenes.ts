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
import goldenHour from '../assets/images/scenes/03-golden-hour.jpg';
import cityLights from '../assets/images/scenes/04-city-lights.jpg';
import capeOnDusk from '../assets/images/scenes/05-cape-on-dusk.jpg';
import lair from '../assets/images/scenes/06-lair.jpg';
import ledge from '../assets/images/scenes/07-ledge.jpg';
import busStop from '../assets/images/scenes/08-bus-stop.jpg';
import rainFireEscape from '../assets/images/scenes/08-rain-fire-escape.jpg';
import keyboard from '../assets/images/scenes/09-keyboard.jpg';
import waiting from '../assets/images/scenes/11-waiting.jpg';
import alley from '../assets/images/scenes/12-alley.jpg';
import street from '../assets/images/scenes/13-street.jpg';
import onCall from '../assets/images/scenes/14-on-call.jpg';
import fog from '../assets/images/scenes/15-fog.jpg';
import sideQuest from '../assets/images/scenes/16-side-quest.jpg';
import lastTodo from '../assets/images/scenes/18-last-todo.jpg';
import greenGlow from '../assets/images/scenes/19-green-glow.jpg';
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
  keyboard: {
    src: keyboard,
    alt: 'The Hero, seen from behind, typing at a glowing laptop by an arched window under a full moon, with Claudius the lobster on the sill beside him',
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
  onCall: {
    src: onCall,
    alt: 'Neo in a long black coat and dark glasses, seated in a dim server room among monitors of code and a chart that climbs',
  },
  lastTodo: {
    src: lastTodo,
    alt: 'The Hero typing on a gold laptop beside an open roof hatch at night, with Claudius the lobster in front of him, arms crossed',
  },
  dawn: {
    src: dawn,
    alt: 'The Hero on a rooftop with his laptop under a full moon, as the sky turns gold over the city',
  },
  goldenHour: {
    src: goldenHour,
    alt: 'The Hero seen from behind, working on a glowing laptop on a rooftop ledge as the sun goes down over the city',
  },
  capeOnDusk: {
    src: capeOnDusk,
    alt: 'The Hero typing on a gold laptop on a rooftop ledge at dusk, with his sidekick in a green suit looking over his shoulder',
  },
  ledge: {
    src: ledge,
    alt: 'The Hero sitting on a rooftop ledge beside his gold laptop, talking with Claudius the lobster under a full moon',
  },
  busStop: {
    src: busStop,
    alt: 'The Hero typing on a gold laptop beside Claudius the lobster on a bench in a glass bus shelter, in the rain under a full moon',
  },
  rainFireEscape: {
    src: rainFireEscape,
    alt: 'The Hero and Claudius the lobster on a fire escape in the rain, under an awning, the Hero holding a glowing laptop',
  },
  fog: {
    src: fog,
    alt: 'The Hero typing on a gold laptop on a rooftop bench beside Claudia the lobster, under a full moon on a foggy night',
  },
  greenGlow: {
    src: greenGlow,
    alt: 'An empty chair at a workbench where two monitors and a laptop glow green under a hanging lamp',
  },
} satisfies Record<string, Scene>;

/** Widths a scene is offered at. Ones wider than the master are skipped. */
export const SCENE_WIDTHS = [480, 640, 960, 1280, 1920, 2560];
