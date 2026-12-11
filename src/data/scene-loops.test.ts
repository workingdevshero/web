import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { HERO_LOOPS, heroLoopArgs } from '../../scripts/hero-loops.mjs';
import { topLevelBoxes, videoSize } from '../lib/mp4';
import { sceneLoops } from './scene-loops';
import { scenes } from './scenes';

const repoFile = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const loops = Object.entries(sceneLoops).map(([name, loop]) => ({ name, ...loop }));

describe('scene loops', () => {
  it('are each a loop of a scene the site has', () => {
    expect(Object.keys(scenes)).toEqual(expect.arrayContaining(Object.keys(sceneLoops)));
  });

  it.each(loops)('$name is silent H.264 that starts playing before it finishes downloading, under 1 MB', ({ src }) => {
    const mp4 = readFileSync(repoFile(`public${src}`));
    expect(mp4.includes('avc1', 0, 'latin1')).toBe(true);
    expect(mp4.includes('mp4a', 0, 'latin1')).toBe(false);
    const boxes = topLevelBoxes(mp4);
    expect(boxes.indexOf('moov')).toBeGreaterThanOrEqual(0);
    expect(boxes.indexOf('moov')).toBeLessThan(boxes.indexOf('mdat'));
    expect(mp4.length).toBeLessThanOrEqual(1024 * 1024);
  });

  it.each(loops)('$name starts from a poster in public/ that is the size of the loop', async ({ src, poster }) => {
    const { width, height } = await sharp(repoFile(`public${poster}`)).metadata();
    expect({ width, height }).toEqual({ width: 1280, height: 720 });
    expect(videoSize(readFileSync(repoFile(`public${src}`)))).toEqual({ width, height });
  });
});

describe('the loop build script', () => {
  it('builds every loop but the Lair, which a blog post already had', () => {
    const built = HERO_LOOPS.map(({ video, image }) => ({ src: video.replace(/^public/, ''), poster: image.replace(/^public/, '') }));
    const { lair, ...rest } = sceneLoops;
    expect(built).toEqual(expect.arrayContaining(Object.values(rest)));
    expect(built).toHaveLength(Object.values(rest).length);
    expect(readFileSync(repoFile('scripts/build-post-videos.mjs'), 'utf8')).toContain(`video: 'public${lair.src}'`);
  });

  it('reads each loop from a source kept in brand/loops, named after its scene', () => {
    for (const { source } of HERO_LOOPS) {
      expect(source).toMatch(/^brand\/loops\/\d\d-[a-z-]+-loop\.mp4$/);
      expect(existsSync(repoFile(source))).toBe(true);
      expect(existsSync(repoFile(source.replace('brand/loops/', 'src/assets/images/scenes/').replace('-loop.mp4', '.jpg')))).toBe(true);
    }
  });

  it('encodes without sound, with the index at the front', () => {
    const args = heroLoopArgs();
    expect(args).toContain('-an');
    expect(args.join(' ')).toContain('-movflags +faststart');
    expect(args.join(' ')).toContain('-c:v libx264');
  });
});
