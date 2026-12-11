import { describe, expect, it } from 'vitest';
import { rectsPath, skyline, type Skyline } from './skyline';

/** Every skyline on the site: the home hero, PageHero, the footer and the links page. */
const ON_THE_SITE = [
  { seed: 7, height: 120 },
  { seed: 19, height: 120 },
  { seed: 41, height: 110 },
  { seed: 58, height: 90 },
];

/** Phones, tablets, laptops, desktop monitors, an ultrawide and a 4K screen. */
const SCREENS = [390, 768, 1024, 1440, 1920, 2560, 3440, 3840];

/**
 * How much of the top of the drawing a screen cuts off, in the drawing's units.
 *
 * Skyline.astro's svg is as wide as the screen and as tall as the drawing, with
 * preserveAspectRatio="xMidYMax slice": a screen wider than the drawing
 * magnifies it to reach both sides, the bottom edge stays put, and whatever
 * then stands taller than the svg is cropped.
 */
function croppedOffTheTop({ width, height }: Skyline, screen: number): number {
  const scale = Math.max(screen / width, 1);
  return height - height / scale;
}

describe('skyline', () => {
  it('draws the same skyline for the same seed, so a page does not change between builds', () => {
    expect(skyline(7)).toEqual(skyline(7));
  });

  it('draws a different skyline for a different seed', () => {
    expect(skyline(7).silhouette).not.toEqual(skyline(41).silhouette);
  });

  it.each([7, 19, 41])('seed %i: runs past both edges with no gap wider than an alley', (seed) => {
    const { x, width, height, silhouette } = skyline(seed);
    // Buildings reach the ground; what stands on a roof does not.
    const buildings = silhouette.filter((rect) => rect.y + rect.height === height).sort((a, b) => a.x - b.x);

    expect(buildings[0].x).toBeLessThan(x);
    expect(buildings.at(-1)!.x + buildings.at(-1)!.width).toBeGreaterThan(x + width);
    for (let i = 1; i < buildings.length; i++) {
      const gap = buildings[i].x - (buildings[i - 1].x + buildings[i - 1].width);
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThanOrEqual(6);
    }
  });

  it.each([7, 19, 41])('seed %i: stays inside its height and lights only windows that are in a building', (seed) => {
    const { height, silhouette, windows } = skyline(seed, { height: 110 });
    const buildings = silhouette.filter((rect) => rect.y + rect.height === height);

    for (const rect of silhouette) expect(rect.y).toBeGreaterThanOrEqual(0);
    expect(windows.length).toBeGreaterThan(0);
    for (const window of windows) {
      const home = buildings.find(
        (b) => window.x >= b.x && window.x + window.width <= b.x + b.width && window.y >= b.y && window.y + window.height <= height,
      );
      expect(home).toBeDefined();
      expect([0.5, 0.7, 0.9, 1]).toContain(window.opacity);
    }
  });

  it.each(ON_THE_SITE)('seed $seed, $height tall: no screen crops a roof or a lit window', ({ seed, height }) => {
    const drawing = skyline(seed, { height });
    const highest = Math.min(...[...drawing.silhouette, ...drawing.windows].map((rect) => rect.y));

    for (const screen of SCREENS) expect(croppedOffTheTop(drawing, screen), `${screen} wide`).toBeLessThanOrEqual(highest);
  });

  it('crops the roofs on a screen wider than the drawing, which is why the drawing is as wide as the widest screen', () => {
    const narrow = skyline(41, { height: 110, width: 1440 });
    const highest = Math.min(...narrow.silhouette.map((rect) => rect.y));

    expect(croppedOffTheTop(narrow, 1440)).toBe(0);
    expect(croppedOffTheTop(narrow, 1920)).toBeGreaterThan(highest);
  });

  it.each(ON_THE_SITE)('seed $seed, $height tall: a wider row adds buildings at its ends and moves none in the middle', ({ seed, height }) => {
    const middle = skyline(seed, { height, width: 1440 });
    const row = skyline(seed, { height });

    expect(row.width).toBeGreaterThan(middle.width);
    // Both are centred on the same point, so a screen that shows only the middle shows the same part of each.
    expect(row.x + row.width / 2).toBe(middle.x + middle.width / 2);
    for (const part of ['silhouette', 'windows'] as const) {
      const added = row[part].slice(middle[part].length);
      expect(row[part].slice(0, middle[part].length)).toEqual(middle[part]);
      for (const rect of added) expect(rect.x + rect.width <= middle.x || rect.x >= middle.x + middle.width).toBe(true);
    }
  });

  it('lights no windows when asked for a dark city', () => {
    expect(skyline(7, { lit: 0 }).windows).toEqual([]);
  });

  it('writes rectangles as one closed path each', () => {
    expect(rectsPath([{ x: 4, y: 10, width: 5, height: 7 }, { x: -12, y: 0, width: 1.5, height: 18 }])).toBe(
      'M4 10h5v7h-5zM-12 0h1.5v18h-1.5z',
    );
  });
});
