import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoPath = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const page = readFileSync(repoPath('src/pages/portfolio/hey-bible.astro'), 'utf8');
const imageDir = '/images/portfolio/hey-bible/';
const used = [...page.matchAll(/src="(\/images\/[^"]+)"/g)].map((match) => match[1]);

describe('Hey Bible case study', () => {
  it('links only to images that exist', () => {
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((src) => !existsSync(repoPath(`public${src}`)))).toEqual([]);
  });

  it('ships no image the page does not show, so old-look screenshots are gone', () => {
    const shipped = readdirSync(repoPath(`public${imageDir}`)).map((file) => imageDir + file);
    expect(shipped.filter((src) => !used.includes(src))).toEqual([]);
  });

  it('shows eight screenshots, each with its own description', () => {
    const alts = [...page.matchAll(/<img [^>]*alt="([^"]+)"[^>]*lightbox-img/g)].map((match) => match[1]);
    expect(alts).toHaveLength(8);
    expect(new Set(alts).size).toBe(8);
  });

  it('shows and describes the Audiobook', () => {
    expect(used).toContain(`${imageDir}audiobook.webp`);
    expect(page).toContain('the Audiobook reads the whole Bible aloud');
  });

  it('no longer uses the old blue, on the page or its portfolio card', () => {
    const index = readFileSync(repoPath('src/pages/portfolio/index.astro'), 'utf8');
    // The card is one entry of the page's `projects` list, which ends at the first `  },` after its title
    const card = index.match(/title: 'Hey Bible',[\s\S]*?\n  \},/);
    expect(card?.[0]).toContain("href: '/portfolio/hey-bible'");
    expect(card![0]).not.toMatch(/blue|gradient/);
    expect(page).not.toMatch(/(from|to|text|bg)-blue-/);
  });
});
