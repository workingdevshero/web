/**
 * The loops that play at the top of interior pages (PageHero's sceneVideo),
 * cut from the Heroic Lofi album's loops in brand/loops. Each source is named
 * after its scene in src/assets/images/scenes, and src/data/scene-loops.ts
 * names the outputs. The Lair's loop is not here: a blog post already had it
 * (scripts/build-post-videos.mjs).
 */
const loop = (scene, name) => ({
  source: `brand/loops/${scene}-loop.mp4`,
  video: `public/videos/scene-${name}-loop.mp4`,
  image: `public/images/scenes/${name}-loop.jpg`,
});

export const HERO_LOOPS = [
  loop('04-city-lights', 'city-lights'),
  loop('09-keyboard', 'keyboard'),
  loop('13-street', 'street'),
  loop('14-on-call', 'on-call'),
];

/** Silent H.264 High@4.0 in yuv420p that can start playing before it finishes downloading. */
export const heroLoopArgs = (crf = 23) => [
  '-an', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
  '-preset', 'slow', '-crf', String(crf),
  '-movflags', '+faststart',
];
