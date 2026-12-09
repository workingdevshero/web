import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { topLevelBoxes, videoSize } from '../src/lib/mp4';
import { TIMELAPSE, timelapseDuration, timelapseFilter } from './revit-timelapse.mjs';

const repoPath = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

describe('Revit timelapse settings', () => {
  // The recording is 1728x1080. Its title bar (the signed-in Autodesk account)
  // ends near y=60 and the Windows taskbar starts near y=1020.
  it('keeps only the drawing area, so the account name and the taskbar are cut off', () => {
    const { x, y, width, height } = TIMELAPSE.crop;
    expect(y).toBeGreaterThanOrEqual(200);
    expect(y + height).toBeLessThanOrEqual(960);
    expect(x).toBeGreaterThanOrEqual(360);
    expect(x + width).toBeLessThanOrEqual(1710);
  });

  it('crops to the shape it scales to', () => {
    const { crop, size } = TIMELAPSE;
    expect(Math.abs(crop.width / crop.height - size.width / size.height)).toBeLessThan(0.002);
  });

  it('cuts each part, speeds it up, joins them and holds the last frame', () => {
    expect(timelapseFilter()).toBe(
      '[0:v]trim=10:216,setpts=(PTS-STARTPTS)/12[part0];' +
        '[0:v]trim=216:239.5,setpts=(PTS-STARTPTS)/4[part1];' +
        '[part0][part1]concat=n=2:v=1[joined];' +
        '[joined]crop=1340:754:362:204,scale=1280:720:flags=lanczos,setsar=1,fps=24,tpad=stop_mode=clone:stop_duration=1.5,format=yuv420p[v]',
    );
  });

  it('runs about 25 seconds for about four minutes of recording, as the caption says', () => {
    expect(timelapseDuration()).toBeGreaterThan(24);
    expect(timelapseDuration()).toBeLessThan(26);
    const recorded = TIMELAPSE.segments.at(-1)!.to - TIMELAPSE.segments[0].from;
    expect(recorded / 60).toBeGreaterThan(3.5);
    expect(recorded / 60).toBeLessThan(4.5);
    const page = readFileSync(repoPath('src/pages/portfolio/mcp-servers-for-revit.astro'), 'utf8');
    expect(page).toContain('About four minutes of work, shown in 25 seconds.');
  });
});

describe('the timelapse on the site', () => {
  const mp4 = readFileSync(repoPath('public/videos/revit-data-center.mp4'));

  it('is a silent H.264 video that can start before the download ends, at most 3 MB', () => {
    expect(mp4.includes('avc1', 0, 'latin1')).toBe(true);
    expect(mp4.includes('mp4a', 0, 'latin1')).toBe(false);
    const boxes = topLevelBoxes(mp4);
    expect(boxes.indexOf('moov')).toBeGreaterThanOrEqual(0);
    expect(boxes.indexOf('moov')).toBeLessThan(boxes.indexOf('mdat'));
    expect(mp4.length).toBeLessThanOrEqual(3 * 1024 * 1024);
  });

  it('has a poster of the same size, which the portfolio card shows too', async () => {
    const poster = repoPath('public/images/portfolio/mcp-servers-for-revit/data-center.webp');
    const { width, height } = await sharp(poster).metadata();
    expect({ width, height }).toEqual(videoSize(mp4));
    expect({ width, height }).toEqual(TIMELAPSE.size);
    expect(readFileSync(repoPath('src/assets/images/screens/revit-data-center.webp')).equals(readFileSync(poster))).toBe(true);
  });

  it('plays at the top of the case study in a lit window, with its poster', () => {
    const page = readFileSync(repoPath('src/pages/portfolio/mcp-servers-for-revit.astro'), 'utf8');
    expect(page).toMatch(
      /<div slot="media">\s+<LitWindow tone="lit" ratio="16 \/ 9">\s+<PostMedia\s+video="\/videos\/revit-data-center\.mp4"\s+image="\/images\/portfolio\/mcp-servers-for-revit\/data-center\.webp"/,
    );
  });
});
