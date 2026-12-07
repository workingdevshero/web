import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { growthMultiple, olympiaStats as stats } from './olympia-stats';

const page = readFileSync(fileURLToPath(new URL('../pages/portfolio/olympia-fitness.astro', import.meta.url)), 'utf8');

describe('Olympia Fitness numbers', () => {
  it('derives growth from the same months of each year', () => {
    expect(growthMultiple()).toBe('3.6x');
  });

  it('keeps every part within its total', () => {
    expect(stats.olderResults.sincePhotoUpload).toBeLessThanOrEqual(stats.olderResults.total);
    expect(stats.olderResults.total + stats.growth.current + stats.growth.previous).toBeLessThanOrEqual(stats.results);
    expect(stats.retested.improvedOnMost).toBeLessThanOrEqual(stats.retested.athletes);
    expect(stats.retested.athletes).toBeLessThanOrEqual(stats.athletes);
  });
});

describe('the Olympia Fitness case study', () => {
  it('reads its numbers from the data file instead of repeating them', () => {
    expect(page).toContain("from '@/data/olympia-stats'");
    for (const figure of ['4,610', '1,400', '861', '3.6x']) expect(page).not.toContain(figure);
  });

  it('tells the paper import story with the trainer approving each sheet', () => {
    expect(page).toContain('From Paper to App, One Photo at a Time');
    expect(page).toContain('3. The trainer approves');
  });

  it('says growing up explains some of the progress', () => {
    expect(page).toContain('under 18 and still growing');
  });

  it('no longer promises AI workout recommendations', () => {
    expect(page).not.toMatch(/workout recommendations/i);
  });
});
