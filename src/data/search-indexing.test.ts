import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { addTrailingSlashes } from '../plugins/trailing-slash-links.mjs';

const repoFile = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');

describe('addTrailingSlashes', () => {
  const isPage = (path: string) => ['/about', '/blog/mog'].includes(path);
  const fix = (html: string) => addTrailingSlashes(html, isPage);

  it('points links at the canonical URL, keeping any query or fragment', () => {
    expect(fix('<a class="x" href="/about">')).toBe('<a class="x" href="/about/">');
    expect(fix('<a href="/blog/mog#why">')).toBe('<a href="/blog/mog/#why">');
    expect(fix('<a href="/about?a=1">')).toBe('<a href="/about/?a=1">');
  });

  it.each(['<a href="/">', '<a href="/about/">', '<a href="/rss.xml">', '<a href="/discord">', '<a href="//about">', '<a href="https://x.com/about">', '<link href="/about">'])(
    'leaves %s alone',
    (html) => expect(fix(html)).toBe(html),
  );

  it('leaves protocol-relative links alone even when the path is a page', () => {
    expect(addTrailingSlashes('<a href="//about">', () => true)).toBe('<a href="//about">');
  });
});

describe('_redirects', () => {
  const rules = repoFile('public/_redirects')
    .split('\n')
    .filter((line) => line.startsWith('/'))
    .map((line) => line.split(/\s+/));
  const sources = rules.map(([from]) => from);

  it('matches every exact rule with and without the trailing slash', () => {
    const exact = sources.filter((from) => !from.endsWith('*'));
    const twin = (from: string) => (from.endsWith('/') ? from.slice(0, -1) : `${from}/`);
    const hasTwin = (from: string) => sources.includes(twin(from)) || sources.includes(`${from}/*`);
    expect(exact.filter((from) => !hasTwin(from))).toEqual([]);
  });

  it('gives every /x/* splat a rule for the bare /x, which the splat does not match', () => {
    const splats = sources.filter((from) => from.endsWith('/*'));
    expect(splats.filter((from) => !sources.includes(from.slice(0, -2)))).toEqual([]);
  });

  it('has no duplicate rules, and never redirects to another redirect', () => {
    expect(new Set(sources).size).toBe(sources.length);
    expect(rules.filter(([, to]) => sources.includes(to))).toEqual([]);
  });
});

describe('pages kept out of search', () => {
  it('marks tag pages noindex and leaves them out of the sitemap', () => {
    expect(repoFile('src/pages/blog/tag/[tag].astro')).toMatch(/<BaseLayout[^>]*\bnoindex\b/);
    expect(repoFile('astro.config.mjs')).toContain("startsWith('/blog/tag/')");
  });

  it('marks the Markdown mirrors noindex', () => {
    expect(repoFile('public/_headers')).toMatch(/^\/blog\/\*\.md\n {2}X-Robots-Tag: noindex$/m);
  });
});
