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

describe('Automate It case study', () => {
  const page = repoFile('src/pages/portfolio/automate-it.astro');

  it('lists every publishing destination automate.it.com advertises', () => {
    for (const destination of ['X', 'LinkedIn', 'Instagram', 'Facebook', 'Threads', 'Bluesky', 'YouTube', 'TikTok', 'Google Business Profile', 'Discord', 'Ghost', 'RSS']) {
      expect(page).toContain(destination);
    }
  });

  it('makes no content-type count claim', () => {
    expect(page).not.toMatch(/\d+ content types/i);
  });

  it('covers business automations and links the trial', () => {
    expect(page).toContain('Beyond Social Media');
    expect(page).toContain('/portfolio/olympia-fitness');
    expect(page).toContain('Start Free Trial');
  });

  it('shows screenshots of the app that exist in public/', () => {
    const images = [...page.matchAll(/src="(\/images\/portfolio\/automate-it\/[^"]+)"/g)].map((m) => m[1]);
    expect(images).toEqual([
      '/images/portfolio/automate-it/review.png',
      '/images/portfolio/automate-it/board.png',
      '/images/portfolio/automate-it/schedule.png',
    ]);
    for (const image of images) expect(() => repoFile(`public${image}`)).not.toThrow();
  });

  it('shows the four feature cards with the shared FeatureCard component', () => {
    expect(page).toContain("import FeatureCard from '@components/ui/FeatureCard.astro'");
    for (const title of ['Publishing', 'The Review Gate', 'Agents', 'Platform']) {
      expect(page).toContain(`<FeatureCard title="${title}"`);
    }
    expect(page).not.toContain('bg-primary-50 rounded-xl');
  });

  it('uses the current Automate It tagline everywhere it appears', () => {
    const surfaces = [
      page,
      repoFile('src/pages/portfolio/index.astro'),
      repoFile('src/components/home/PortfolioPreview.astro'),
      repoFile('src/components/home/ProductSpotlight.astro'),
      repoFile('src/data/links.ts'),
      repoFile('src/pages/services/custom-automations.astro'),
    ];
    for (const text of surfaces) {
      expect(text).toMatch(/your social calendar, on autopilot/i);
      expect(text).not.toMatch(/social media on autopilot/i);
    }
  });
});

describe('portfolio case studies', () => {
  const pages = ['automate-it', 'chartsplat', 'hey-bible', 'markydowny', 'mcp-servers-for-revit', 'olympia-fitness', 'factory', 'wdh-sh'];

  it.each(pages)('%s uses the shared FeatureCard instead of the old flat boxes', (name) => {
    const page = repoFile(`src/pages/portfolio/${name}.astro`);
    expect(page).toContain("import FeatureCard from '@components/ui/FeatureCard.astro'");
    expect(page).toContain('<FeatureCard title=');
    expect(page).not.toContain('bg-primary-50 rounded-xl');
  });

  it('keeps every card icon defined in FeatureCard', () => {
    const card = repoFile('src/components/ui/FeatureCard.astro');
    for (const name of pages) {
      for (const [, icon] of repoFile(`src/pages/portfolio/${name}.astro`).matchAll(/<FeatureCard[^>]*icon="([^"]+)"/g)) {
        expect(card).toMatch(new RegExp(`\\n  ${icon}: '`));
      }
    }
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
  it('features Olympia Fitness instead of MCP Servers for Revit on the homepage', () => {
    const titles = [...repoFile('src/components/home/PortfolioPreview.astro').matchAll(/^    title: '([^']+)'/gm)].map((m) => m[1]);
    expect(titles).toEqual(['Automate It', 'Software Factory', 'WDH.sh', 'Olympia Fitness']);
  });

  it('lists Automate It and Software Factory first, then Olympia Fitness and Hey Bible, with MCP Servers for Revit last', () => {
    const titles = [...repoFile('src/pages/portfolio/index.astro').matchAll(/^    title: '([^']+)'/gm)].map((m) => m[1]);
    expect(titles.slice(0, 4)).toEqual(['Automate It', 'Software Factory', 'Olympia Fitness', 'Hey Bible']);
    expect(titles.at(-1)).toBe('MCP Servers for Revit');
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
