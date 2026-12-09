/**
 * The skyline that divides sections in the Midnight Rooftop theme: a row of
 * building silhouettes with lit windows, like the ones in the hero loop.
 *
 * It is drawn from a seed, so a page gets the same skyline on every build and
 * two dividers on one page can differ. Skyline.astro renders the result.
 */
export interface SkylineRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SkylineWindow extends SkylineRect {
  /** How brightly the window is lit: 0.5, 0.7, 0.9 or 1. */
  opacity: number;
}

export interface Skyline {
  width: number;
  height: number;
  /** Buildings and what stands on their roofs: water towers, stair bulkheads, antennas. */
  silhouette: SkylineRect[];
  windows: SkylineWindow[];
}

export interface SkylineOptions {
  /** Height of the drawing, and of the tallest possible building, in pixels. */
  height?: number;
  /** Share of windows that are lit in an ordinary building, 0 to 1. */
  lit?: number;
  width?: number;
}

/** A small seeded generator (mulberry32), so the drawing never changes between builds. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BUILDING_WIDTHS = [34, 42, 52, 60, 72, 88, 104];
/** Most buildings touch; some leave an alley. Nothing narrower, which would read as a crack over a bright scene. */
const GAPS = [0, 0, 0, 6];
/** Some buildings are dark, most are ordinary, a few have everyone working late. */
const OCCUPANCY = [0, 0.5, 1, 1, 1.6];
const WINDOW_GLOW = [0.5, 0.7, 0.9, 1];

export function skyline(seed: number, { height = 120, lit = 0.3, width = 1440 }: SkylineOptions = {}): Skyline {
  const next = random(seed);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)];

  const silhouette: SkylineRect[] = [];
  const windows: SkylineWindow[] = [];
  const shortest = Math.floor(height * 0.26);
  const tallest = Math.floor(height * 0.9);

  // Start and end past the edges, so the row has no gap when the SVG is sliced to fit.
  let x = -12;
  while (x < width + 12) {
    const w = pick(BUILDING_WIDTHS);
    const h = shortest + Math.floor(next() * (tallest - shortest + 1));
    const top = height - h;
    silhouette.push({ x, y: top, width: w, height: h });

    // What stands on the roof, where there is headroom for it under the top edge.
    const roof = next();
    if (top < 18) {
      // The tallest buildings stay bare.
    } else if (roof < 0.16 && w >= 52) {
      // Water tower on two legs
      const tx = Math.floor(x + w * 0.3);
      silhouette.push(
        { x: tx, y: top - 17, width: 14, height: 11 },
        { x: tx + 2, y: top - 6, width: 2, height: 6 },
        { x: tx + 10, y: top - 6, width: 2, height: 6 },
      );
    } else if (roof < 0.4) {
      // Stair bulkhead
      silhouette.push({ x: Math.floor(x + w * 0.55), y: top - 8, width: Math.floor(w * 0.3), height: 8 });
    } else if (roof < 0.5) {
      // Antenna
      silhouette.push({ x: Math.floor(x + w * 0.7), y: top - 18, width: 1.5, height: 18 });
    }

    const chance = lit * pick(OCCUPANCY);
    const columns = Math.floor((w - 12) / 10);
    const rows = Math.floor((h - 14) / 14);
    for (let column = 0; column < columns; column++) {
      for (let row = 0; row < rows; row++) {
        if (next() < chance) {
          windows.push({ x: x + 8 + column * 10, y: top + 10 + row * 14, width: 5, height: 7, opacity: pick(WINDOW_GLOW) });
        }
      }
    }

    x += w + pick(GAPS);
  }

  return { width, height, silhouette, windows };
}

/** One SVG path for a set of rectangles: far smaller in the page than a `<rect>` each. */
export function rectsPath(rects: readonly SkylineRect[]): string {
  return rects.map((r) => `M${r.x} ${r.y}h${r.width}v${r.height}h${-r.width}z`).join('');
}
