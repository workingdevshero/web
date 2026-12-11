/**
 * The settings for the looping video in the home page's Automate It section,
 * and the ffmpeg filter built from them. scripts/build-spotlight-wall.mjs runs it.
 *
 * The source is Automate It's App Store header video (3840x1646, 28 seconds,
 * a loop): a wall of approved posts scrolling behind a phone that steps
 * through the review queue, with the tagline "Social media, on autopilot." on
 * a plate to the phone's left. The section already has its own heading, so
 * only the phone and the wall to its right are kept. The header video is a
 * marketing master and is not in this repository.
 */
export const SPOTLIGHT_WALL = {
  /** The phone and the wall right of it. The tagline plate ends near x=1900. */
  crop: { x: 1960, y: 0, width: 1880, height: 1645 },
  /** 8:7, the frame's shape in ProductSpotlight.astro. */
  size: { width: 1024, height: 896 },
  fps: 24,
};

/** The filter: crop to the phone and wall, scale, and set the frame rate. */
export function spotlightWallFilter({ crop, size, fps } = SPOTLIGHT_WALL) {
  return [
    `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}`,
    `scale=${size.width}:${size.height}:flags=lanczos`,
    'setsar=1',
    `fps=${fps}`,
    'format=yuv420p',
  ].join(',');
}
