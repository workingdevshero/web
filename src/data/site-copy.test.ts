import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { socialLinks } from './social';
import { SITE_TAGLINE } from '../utils/agentContent';

const repoFile = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');

describe('positioning', () => {
  const surfaces = [
    'src/components/home/Hero.astro',
    'src/components/home/NewsletterCTA.astro',
    'src/components/home/PortfolioPreview.astro',
    'src/components/home/ServicesPreview.astro',
    'src/components/layout/Footer.astro',
    'src/layouts/BaseLayout.astro',
    'src/layouts/ServicePage.astro',
    'src/pages/about.astro',
    'src/pages/contact.astro',
    'src/pages/index.astro',
    'src/pages/newsletter.astro',
    'src/pages/portfolio/index.astro',
    'src/pages/services/consulting.astro',
    'src/pages/services/full-stack.astro',
    'src/pages/services/index.astro',
    'src/utils/agentContent.ts',
  ];
  const boilerplate = [
    /AI-enabled/i,
    /startups? (?:and|to) enterprises?/i,
    /intelligent software/i,
    /democratize/i,
    /builders who ship/i,
    /bring your ideas to life/i,
    /amazing/i,
  ];

  it.each(surfaces)('%s speaks to a business owner, with none of the old agency boilerplate', (path) => {
    const text = repoFile(path);
    for (const phrase of boilerplate) expect(text).not.toMatch(phrase);
  });

  it('keeps the homepage headline the social art carries, and says what we do for a business under it', () => {
    const hero = repoFile('src/components/home/Hero.astro');
    expect(hero).toMatch(/We Build\s+<span[^>]*> AI&#8209;Powered<\/span>\s+<br \/>Software That Ships/);
    expect(hero).toContain('put AI agents to work on your busywork');
    expect(hero).toContain('Nothing goes out until you approve it.');
  });

  it('describes us the same way in the footer, the default description and llms.txt', () => {
    expect(SITE_TAGLINE).toContain('custom apps, AI agents that take on your busywork, and software factories for dev teams');
    expect(repoFile('src/components/layout/Footer.astro')).toContain(SITE_TAGLINE);
    expect(repoFile('src/layouts/BaseLayout.astro')).toContain(`"Working Dev's Hero - ${SITE_TAGLINE}"`);
  });
});

describe('about page', () => {
  const about = repoFile('src/pages/about.astro');

  it('tells our story through work the site documents', () => {
    for (const href of ['/portfolio/hey-bible', '/portfolio/automate-it', '/portfolio/factory', '/portfolio/olympia-fitness', '/portfolio/mcp-servers-for-revit', '/team']) {
      expect(about).toContain(`href="${href}"`);
    }
    expect(about).toContain('formatCount(mergedTotal())');
  });

  it('leaves the head count to the team page', () => {
    expect(about).not.toMatch(/two humans|four AI agents/i);
  });
});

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

  it.each(Object.entries(surfaces))('invites business owners as well as developers on the %s', (_, text) => {
    expect(text).toContain('For anyone putting AI to work in their business or their code.');
  });

  it('describes the same build log in the footer', () => {
    const footer = repoFile('src/components/layout/Footer.astro');
    expect(footer).toContain("What we're building with AI agents, what worked, and what didn't.");
    expect(footer).not.toMatch(/dev tips/i);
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
    for (const value of ['full-stack', 'automations', 'factory', 'consulting']) {
      expect(contact).toContain(`<option value="${value}">`);
    }
  });

  it('lists the services in the same order as the rest of the site, Full-Stack Development first', () => {
    const contact = repoFile('src/pages/contact.astro');
    const values = [...contact.matchAll(/<option value="([a-z-]+)">/g)].map((match) => match[1]);
    expect(values).toEqual(['full-stack', 'automations', 'factory', 'consulting', 'other']);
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

  it('uses the current Automate It tagline everywhere it appears', () => {
    const surfaces = [
      page,
      repoFile('src/pages/portfolio/index.astro'),
      repoFile('src/components/home/PortfolioPreview.astro'),
      repoFile('src/components/home/ProductSpotlight.astro'),
      repoFile('src/data/links.ts'),
      repoFile('src/pages/services/automations.astro'),
    ];
    for (const text of surfaces) {
      expect(text).toMatch(/your social calendar, on autopilot/i);
      expect(text).not.toMatch(/social media on autopilot/i);
    }
  });
});

describe('portfolio case studies', () => {
  const pages = ['automate-it', 'chartsplat', 'hey-bible', 'markydowny', 'mcp-servers-for-revit', 'olympia-fitness', 'factory', 'wdh-sh'];

  it.each(pages)('%s lists its technologies near the end, with no feature cards', (name) => {
    const page = repoFile(`src/pages/portfolio/${name}.astro`);
    expect(page).toContain("import BuiltWith from '@components/portfolio/BuiltWith.astro'");
    expect(page).toMatch(/<BuiltWith[^>]*\n    rows=\{\[[\s\S]+?\]\}\n  \/>\n\n  <!-- (?:CTA Section|Dashboard) -->/);
    expect(page).not.toContain('FeatureCard');
  });

  it('covers every case study', () => {
    const files = readdirSync(fileURLToPath(new URL('../pages/portfolio', import.meta.url))).filter((file) => file !== 'index.astro');
    expect(files.map((file) => file.replace('.astro', '')).sort()).toEqual([...pages].sort());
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
  it('features the same first four projects on the homepage', () => {
    const titles = [...repoFile('src/components/home/PortfolioPreview.astro').matchAll(/^    title: '([^']+)'/gm)].map((m) => m[1]);
    expect(titles).toEqual(['Automate It', 'Software Factory', 'Olympia Fitness', 'Hey Bible']);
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
