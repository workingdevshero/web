import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { caseStudies } from './case-studies';

const repoFile = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

/** The cards on /portfolio, read from the page source: title, description and link of each. */
function portfolioCards() {
  const source = readFileSync(repoFile('src/pages/portfolio/index.astro'), 'utf8');
  const cards = source.matchAll(/^    title: '([^']+)',\n    description: '((?:[^'\\]|\\.)+)',\n(?:    [a-z]+: .+\n)*?    href: '([^']+)',/gm);
  return [...cards].map(([, name, summary, href]) => ({ name, summary, path: `${href}/` }));
}

describe('case studies', () => {
  it('lists the same projects as /portfolio, in the same order and the same words', () => {
    expect(portfolioCards().length).toBeGreaterThan(0);
    expect(caseStudies).toEqual(portfolioCards());
  });

  it.each(caseStudies)('$name links a case study page that exists', (study) => {
    const slug = study.path.match(/^\/portfolio\/([a-z-]+)\/$/)?.[1];
    expect(slug).toBeDefined();
    expect(existsSync(repoFile(`src/pages/portfolio/${slug}.astro`))).toBe(true);
  });
});
