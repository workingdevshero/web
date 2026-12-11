/**
 * The settings for the looping video in the home page's Automate It section,
 * and the ffmpeg filter built from them. scripts/build-spotlight-wall.mjs runs it.
 *
 * The source is Automate It's App Store header video (3840x1646, 28 seconds,
 * a loop): a wall of approved posts scrolling behind a phone that steps
 * through the review queue, with the tagline "Social media, on autopilot." on
 * a plate to the phone's left. The section already has its own heading, so
 * the plate stays out, and the phone sits in the middle of the frame: the
 * phone's strip of the header video is laid over the wall-only version of the
 * same video, which runs in step with it and has no plate. Both are marketing
 * masters and are not in this repository.
 */
export const SPOTLIGHT_WALL = {
  /** Where the phone's body is in the header video. */
  phoneBody: { left: 2079, right: 2771 },
  /** The strip of the header video laid over the wall: the phone and its shadow. The plate ends near x=1900. */
  phone: { x: 1960, width: 960 },
  /** 8:7 with the phone in the middle. */
  crop: { x: 1485, y: 0, width: 1880, height: 1645 },
  /** 8:7, the frame's shape in ProductSpotlight.astro. */
  size: { width: 1024, height: 896 },
  fps: 24,
};

/**
 * The filter for two inputs, the header video and then the wall-only video:
 * lay the phone's strip over the wall, crop around the phone, scale, and set
 * the frame rate. The result is labelled [out].
 */
export function spotlightWallFilter({ phone, crop, size, fps } = SPOTLIGHT_WALL) {
  return [
    `[0:v]crop=${phone.width}:ih:${phone.x}:0[phone]`,
    `[1:v][phone]overlay=${phone.x}:0[wall]`,
    `[wall]${[
      `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}`,
      `scale=${size.width}:${size.height}:flags=lanczos`,
      'setsar=1',
      `fps=${fps}`,
      'format=yuv420p',
    ].join(',')}[out]`,
  ].join(';');
}
