import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { socialLinks } from './social';

const repoFile = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');

describe('newsletter copy', () => {
  const surfaces = {
    homepage: repoFile('src/components/home/NewsletterCTA.astro'),
    page: repoFile('src/pages/newsletter.astro'),
  };

  it.each(Object.entries(surfaces))('makes no cadence or subscriber-count promise on the %s', (_, text) => {
    expect(text).not.toMatch(/weekly/i);
    expect(text).not.toMatch(/\d+\+/);
  });

  it('describes the build log on the homepage and newsletter page', () => {
    expect(surfaces.homepage).toContain("What we're building with AI agents");
    expect(surfaces.page).toContain("What we're building with AI agents");
  });
});

describe('navigation', () => {
  it('links the blog from the header', () => {
    expect(repoFile('src/components/layout/Navigation.astro')).toContain("{ label: 'Blog', href: '/blog' }");
  });
});

describe('contact form', () => {
  it('offers every service listed on the site', () => {
    const contact = repoFile('src/pages/contact.astro');
    for (const value of ['full-stack', 'operations-ai', 'custom-automations', 'consulting', 'software-factory']) {
      expect(contact).toContain(`<option value="${value}">`);
    }
  });
});

describe('X profile', () => {
  it('uses the X name and x.com URL', () => {
    expect(socialLinks).toContainEqual({ label: 'X', href: 'https://x.com/workingdevshero', icon: 'twitter' });
    expect(socialLinks.map((link) => link.label)).not.toContain('Twitter');
    expect(repoFile('src/layouts/BlogPost.astro')).toContain('aria-label="Share on X"');
  });
});

describe('Software Factory card', () => {
  it.each([
    ['portfolio page', 'src/pages/portfolio/index.astro'],
    ['homepage preview', 'src/components/home/PortfolioPreview.astro'],
  ])('is the second card on the %s, titled Software Factory and linking Supermog', (_, path) => {
    const titles = [...repoFile(path).matchAll(/^    title: '([^']+)'/gm)].map((m) => m[1]);
    expect(titles[1]).toBe('Software Factory');
    expect(titles).not.toContain('Supermog');
    expect(repoFile(path)).toContain("tags: ['Software Factory', 'AI Agents'],\n    href: '/portfolio/factory'");
  });
});

describe('portfolio page order', () => {
  it('lists Automate It and Software Factory first, then Olympia Fitness and Hey Bible', () => {
    const titles = [...repoFile('src/pages/portfolio/index.astro').matchAll(/^    title: '([^']+)'/gm)].map((m) => m[1]);
    expect(titles.slice(0, 4)).toEqual(['Automate It', 'Software Factory', 'Olympia Fitness', 'Hey Bible']);
  });
});

describe('software factory case study', () => {
  const page = repoFile('src/pages/portfolio/factory.astro');

  it('targets "software factory" in the title, description and heading', () => {
    expect(page).toContain('title="AI Software Factory - Supermog Case Study"');
    expect(page).toMatch(/description="Our AI software factory/);
    expect(page).toMatch(/<h1[^>]*>\s*Software Factory\s*<\/h1>/);
  });

  it('presents Supermog as our instance that we also set up for clients', () => {
    expect(page).toContain('Supermog is our instance of the factory');
    expect(page).toContain('we set up software factories for clients');
  });

  it('redirects the old /portfolio/supermog URL', () => {
    expect(repoFile('public/_redirects')).toContain('/portfolio/supermog /portfolio/factory 301');
  });
});
