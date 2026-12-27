import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoPath = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const page = readFileSync(repoPath('src/pages/portfolio/wdh-btc.astro'), 'utf8');
const imageDir = '/images/portfolio/wdh-btc/';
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
});
