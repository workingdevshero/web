/**
 * The ffmpeg filter graph for a post cover whose loop plays inside a window in a card.
 *
 * Input 0 is the loop and input 1 the card's screenshot, which is transparent
 * where the window is. The loop is scaled to cover the window, cropped to it,
 * padded out to the full frame, and the card is laid over it. The loop stays
 * the main input, so the video keeps the loop's frame rate and length.
 *
 * @param {{ width: number, height: number }} options.source  The loop's size.
 * @param {{ width: number, height: number }} options.size  The finished video's size.
 * @param {{ x: number, y: number, width: number, height: number, focusX?: number }} options.window
 *   Where the loop shows. focusX (0 to 1, default 0.5) is how far across the
 *   scaled loop the crop sits when the loop is wider than the window.
 */
export function cardFilter({ source, size, window }) {
  const even = (value) => 2 * Math.ceil(value / 2);
  // Scale so the loop covers the window: match the window on one side and overflow on the other.
  // Dimensions are rounded up to even numbers, which the scaler needs for yuv420p.
  const wider = source.width * window.height > window.width * source.height;
  const scaled = wider
    ? { width: even((source.width * window.height) / source.height), height: even(window.height) }
    : { width: even(window.width), height: even((source.height * window.width) / source.width) };
  const focusX = window.focusX ?? 0.5;
  const cropX = Math.round((scaled.width - window.width) * focusX);
  const cropY = Math.round((scaled.height - window.height) / 2);

  return [
    `[0:v]scale=${scaled.width}:${scaled.height}:flags=lanczos`,
    `crop=${window.width}:${window.height}:${cropX}:${cropY}`,
    `pad=${size.width}:${size.height}:${window.x}:${window.y}:black[scene];[scene][1:v]overlay=0:0:format=auto`,
    'format=yuv420p[v]',
  ].join(',');
}
