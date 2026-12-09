import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain .mjs build helper without type declarations
import { cardFilter } from './post-video-filter.mjs';

const size = { width: 1280, height: 720 };

describe('cardFilter', () => {
  it('fits a 16:9 loop into the window and lays the card over it', () => {
    const filter = cardFilter({
      source: { width: 1280, height: 720 },
      size,
      window: { x: 656, y: 150, width: 548, height: 372, focusX: 0.62 },
    });

    expect(filter).toBe(
      '[0:v]scale=662:372:flags=lanczos,crop=548:372:71:0,pad=1280:720:656:150:black[scene];'
        + '[scene][1:v]overlay=0:0:format=auto,format=yuv420p[v]',
    );
  });

  it('centers the crop when no focus is given', () => {
    const filter = cardFilter({
      source: { width: 1280, height: 720 },
      size,
      window: { x: 0, y: 0, width: 548, height: 372 },
    });

    expect(filter).toContain('crop=548:372:57:0');
  });

  it('crops top and bottom evenly when the loop is taller than the window', () => {
    const filter = cardFilter({
      source: { width: 1080, height: 1920 },
      size,
      window: { x: 100, y: 100, width: 540, height: 360 },
    });

    expect(filter).toContain('scale=540:960:flags=lanczos,crop=540:360:0:300');
  });

  it('scales to even dimensions that cover the window', () => {
    const window = { x: 0, y: 0, width: 501, height: 333 };
    const [, width, height] = cardFilter({ source: { width: 1280, height: 720 }, size, window })
      .match(/scale=(\d+):(\d+)/)!
      .map(Number);

    expect(width % 2).toBe(0);
    expect(height % 2).toBe(0);
    expect(width).toBeGreaterThanOrEqual(window.width);
    expect(height).toBeGreaterThanOrEqual(window.height);
  });
});
