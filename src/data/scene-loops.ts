/**
 * Loops of the Heroic Lofi scenes, under public/, each with the frame it
 * starts on. PageHero plays one in the still's place on wide screens (its
 * `sceneVideo`). scripts/build-hero-loops.mjs builds all but the Lair's, which
 * a blog post already had (scripts/build-post-videos.mjs).
 */
export interface SceneLoop {
  src: string;
  /** The loop's first frame. */
  poster: string;
}

export const sceneLoops = {
  cityLights: { src: '/videos/scene-city-lights-loop.mp4', poster: '/images/scenes/city-lights-loop.jpg' },
  lair: { src: '/videos/heroic-lofi-lair-loop.mp4', poster: '/images/blog/heroic-lofi-lair.jpg' },
  keyboard: { src: '/videos/scene-keyboard-loop.mp4', poster: '/images/scenes/keyboard-loop.jpg' },
  street: { src: '/videos/scene-street-loop.mp4', poster: '/images/scenes/street-loop.jpg' },
  // The album's loop keeps the room dark; the still (scenes.onCall) was recolored plum to sit among the other cards.
  onCall: { src: '/videos/scene-on-call-loop.mp4', poster: '/images/scenes/on-call-loop.jpg' },
} satisfies Record<string, SceneLoop>;
