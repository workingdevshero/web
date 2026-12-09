/**
 * The settings for the Revit timelapse on the MCP Servers for Revit case study,
 * and the ffmpeg filter built from them. scripts/build-revit-timelapse.mjs runs it.
 *
 * The source is a recording of the whole Windows desktop (1728x1080, 10 fps).
 * Only Revit's drawing area is kept: the title bar shows the signed-in Autodesk
 * account and the taskbar shows the machine's apps, and neither belongs on the
 * site. The recording itself is not in this repository for the same reason.
 */
export const TIMELAPSE = {
  /** Revit's drawing area in the recording. */
  crop: { x: 362, y: 204, width: 1340, height: 754 },
  size: { width: 1280, height: 720 },
  fps: 24,
  /** Seconds of the recording, and how many times faster each part plays. */
  segments: [
    // The model being built, from the first wall to the last rack.
    { from: 10, to: 216, speed: 12 },
    // The camera turning around the finished model and moving in.
    { from: 216, to: 239.5, speed: 4 },
  ],
  /** Seconds the last frame is held before the loop starts over. */
  hold: 1.5,
};

/** How long the timelapse runs, in seconds. */
export function timelapseDuration({ segments, hold } = TIMELAPSE) {
  return segments.reduce((total, { from, to, speed }) => total + (to - from) / speed, hold);
}

/** The filter graph: cut each part, speed it up, join them, crop to the drawing area and scale. */
export function timelapseFilter({ crop, size, fps, segments, hold } = TIMELAPSE) {
  const parts = segments.map(
    ({ from, to, speed }, index) => `[0:v]trim=${from}:${to},setpts=(PTS-STARTPTS)/${speed}[part${index}]`,
  );
  const joined = `${segments.map((_, index) => `[part${index}]`).join('')}concat=n=${segments.length}:v=1[joined]`;
  const framed = [
    `[joined]crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}`,
    `scale=${size.width}:${size.height}:flags=lanczos`,
    // The crop is a hair off 16:9; without this the file reports 1279 pixels wide.
    'setsar=1',
    `fps=${fps}`,
    `tpad=stop_mode=clone:stop_duration=${hold}`,
    'format=yuv420p[v]',
  ].join(',');
  return [...parts, joined, framed].join(';');
}
