import { describe, expect, it } from 'vitest';
import { rectsPath, skyline } from './skyline';

describe('skyline', () => {
  it('draws the same skyline for the same seed, so a page does not change between builds', () => {
    expect(skyline(7)).toEqual(skyline(7));
  });

  it('draws a different skyline for a different seed', () => {
    expect(skyline(7).silhouette).not.toEqual(skyline(41).silhouette);
  });

  it.each([7, 19, 41])('seed %i: runs past both edges with no gap wider than an alley', (seed) => {
    const { width, height, silhouette } = skyline(seed);
    // Buildings reach the ground; what stands on a roof does not.
    const buildings = silhouette.filter((rect) => rect.y + rect.height === height).sort((a, b) => a.x - b.x);

    expect(buildings[0].x).toBeLessThan(0);
    expect(buildings.at(-1)!.x + buildings.at(-1)!.width).toBeGreaterThan(width);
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

  it('lights no windows when asked for a dark city', () => {
    expect(skyline(7, { lit: 0 }).windows).toEqual([]);
  });

  it('writes rectangles as one closed path each', () => {
    expect(rectsPath([{ x: 4, y: 10, width: 5, height: 7 }, { x: -12, y: 0, width: 1.5, height: 18 }])).toBe(
      'M4 10h5v7h-5zM-12 0h1.5v18h-1.5z',
    );
  });
});
