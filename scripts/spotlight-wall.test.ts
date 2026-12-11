import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { topLevelBoxes, videoSize } from '../src/lib/mp4';
import { SPOTLIGHT_WALL, spotlightWallFilter } from './spotlight-wall.mjs';

const repoPath = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

describe('Automate It wall settings', () => {
  // The header video is 3840x1646. Its tagline plate ("Social media, on autopilot.") ends near x=1900
  // and the phone starts near x=2085. The section has its own heading, so the plate stays out.
  it('keeps the phone and the wall right of it, and leaves the tagline plate out', () => {
    const { x, y, width, height } = SPOTLIGHT_WALL.crop;
    expect(x).toBeGreaterThanOrEqual(1900);
    expect(x).toBeLessThanOrEqual(2085);
    expect(x + width).toBeLessThanOrEqual(3840);
    expect(y + height).toBeLessThanOrEqual(1646);
  });

  it('crops to the shape it scales to, which is the frame the section gives it', () => {
    const { crop, size } = SPOTLIGHT_WALL;
    expect(Math.abs(crop.width / crop.height - size.width / size.height)).toBeLessThan(0.002);
    expect(size.width / size.height).toBeCloseTo(8 / 7, 5);
    expect(readFileSync(repoPath('src/components/home/ProductSpotlight.astro'), 'utf8')).toContain('<ScreenPanel ratio="8 / 7">');
  });

  it('crops, scales and sets the frame rate', () => {
    expect(spotlightWallFilter()).toBe('crop=1880:1645:1960:0,scale=1024:896:flags=lanczos,setsar=1,fps=24,format=yuv420p');
  });
});

describe('the wall on the home page', () => {
  const mp4 = readFileSync(repoPath('public/videos/automate-it-wall.mp4'));

  it('is a silent H.264 video that can start before the download ends, at most 2 MB', () => {
    expect(mp4.includes('avc1', 0, 'latin1')).toBe(true);
    expect(mp4.includes('mp4a', 0, 'latin1')).toBe(false);
    const boxes = topLevelBoxes(mp4);
    expect(boxes.indexOf('moov')).toBeGreaterThanOrEqual(0);
    expect(boxes.indexOf('moov')).toBeLessThan(boxes.indexOf('mdat'));
    expect(mp4.length).toBeLessThanOrEqual(2 * 1024 * 1024);
  });

  it('has a poster of the same size', async () => {
    const { width, height } = await sharp(repoPath('public/images/home/automate-it-wall.webp')).metadata();
    expect({ width, height }).toEqual(videoSize(mp4));
    expect({ width, height }).toEqual(SPOTLIGHT_WALL.size);
  });

  it('plays in the Automate It panel from its poster, and the panel no longer shows a screenshot', () => {
    const section = readFileSync(repoPath('src/components/home/ProductSpotlight.astro'), 'utf8');
    expect(section).toMatch(
      /<ScreenPanel ratio="8 \/ 7">\s+<PostMedia\s+slot="media"\s+video="\/videos\/automate-it-wall\.mp4"\s+image="\/images\/home\/automate-it-wall\.webp"\s+alt="[^"]{40,}"/,
    );
    expect(section).not.toContain('screens.');
  });
});
