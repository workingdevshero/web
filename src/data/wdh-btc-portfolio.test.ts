import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const repoPath = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const page = readFileSync(repoPath('src/pages/portfolio/wdh-btc.astro'), 'utf8');
const imageDir = '/images/portfolio/wdh-btc/';
const index = readFileSync(repoPath('src/pages/portfolio/index.astro'), 'utf8');
const used = [...page.matchAll(/src="(\/images\/[^"]+)"/g)].map((match) => match[1]);

describe('WDH BTC case study', () => {
  it('shows four screenshots that exist, each with its own description', () => {
    const alts = [...page.matchAll(/<img [^>]*alt="([^"]+)"[^>]*lightbox-img/g)].map((match) => match[1]);
    expect(new Set(alts).size).toBe(4);
    expect(used).toHaveLength(4);
    expect(used.filter((src) => !existsSync(repoPath(`public${src}`)))).toEqual([]);
  });

  it('ships no image the page does not show', () => {
    const shipped = readdirSync(repoPath(`public${imageDir}`)).map((file) => imageDir + file);
    expect(shipped.filter((src) => !used.includes(src))).toEqual([]);
  });

  it('links to the App Store by ID, which still works when the app has a new name', () => {
    expect(page).toContain('href="https://apps.apple.com/us/app/id6752259775"');
    expect(page).toContain('href="https://btc.workingdevshero.com"');
  });

  it('says where an address goes when someone looks it up', () => {
    expect(page).toMatch(/sends? [\s\S]{0,80}address[\s\S]{0,80}mempool\.space|mempool\.space[\s\S]{0,200}sends? /);
  });

  it('gives every screenshot the width and height of its file, so nothing shifts as it loads', async () => {
    const declared = [
      ...[...page.matchAll(/<LitWindow [^>]*ratio="(\d+) \/ (\d+)"[^>]*>\s*<img src="([^"]+)"[^>]*width="(\d+)" height="(\d+)"/g)].map(
        ([, ratioW, ratioH, src, width, height]) => ({ src, sizes: [ratioW, ratioH, width, height] }),
      ),
      ...[...index.matchAll(/src: '(\/images\/portfolio\/wdh-btc\/[^']+)',\s*width: (\d+),\s*height: (\d+)/g)].map(
        ([, src, width, height]) => ({ src, sizes: [width, height] }),
      ),
    ];
    expect(declared).toHaveLength(5);
    for (const { src, sizes } of declared) {
      const { width, height } = await sharp(repoPath(`public${src}`)).metadata();
      expect(sizes.map(Number), src).toEqual(sizes.length === 4 ? [width, height, width, height] : [width, height]);
    }
  });
});
