import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { serviceForPath, services } from './services';

const repoFile = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

// The home page preview shows the summary in src/data/services.ts.
const fullStackCopy = [
  'src/pages/services/full-stack.astro',
  'src/pages/services/index.astro',
  'src/data/services.ts',
].map((path) => [path, readFileSync(repoFile(path), 'utf8')] as const);

describe('Full-Stack Development copy', () => {
  it.each(fullStackCopy)('%s covers web, mobile, and desktop like the Google Business Profile', (_path, source) => {
    expect(source).toContain('End-to-end web, mobile, and desktop application development');
  });

  it.each(fullStackCopy)('%s does not list technologies we do not offer', (_path, source) => {
    for (const tech of ['Go)', 'Vue', 'Flutter', 'GCP', 'Azure']) {
      expect(source).not.toContain(tech);
    }
  });

  it('lists desktop app development as a feature', () => {
    const page = readFileSync(repoFile('src/pages/services/full-stack.astro'), 'utf8');
    expect(page).toContain("'Desktop app development'");
  });

  it.each([
    ['src/pages/services/index.astro'],
    ['src/pages/services/full-stack.astro'],
  ])('%s offers API, MCP, and CLI design, not just APIs', (path) => {
    const page = readFileSync(repoFile(path), 'utf8');
    expect(page).toContain("'API, MCP, and CLI design and implementation'");
  });
});

describe("Olympia Fitness's story on the Full-Stack Development page", () => {
  const page = readFileSync(repoFile('src/pages/services/full-stack.astro'), 'utf8');
  const cardStart = page.indexOf("title: 'Olympia Fitness'");
  const card = page.slice(cardStart, page.indexOf('href:', cardStart));

  it('starts from pen and paper in both the short and the long version', () => {
    expect(page.match(/assessed athletes with pen and paper on clipboards/g)).toHaveLength(2);
  });

  it('tells the whole story on the case study card', () => {
    for (const part of [
      'choose which tests to run',
      'handles the scoring',
      'captures photos and videos',
      'reminds the trainer how to administer each test',
      'Results are sent to the athlete',
      'progress is tracked over time',
      'a leaderboard shows athletes how they stack up against their peers',
    ]) {
      expect(card).toContain(part);
    }
  });

  it('no longer describes the app as a list of trainer chores', () => {
    expect(page).not.toContain("We build around your team's routine");
  });
});

describe('service lineup', () => {
  it('lists AI Automations, Full-Stack Development, Software Factory and Consulting in that order', () => {
    expect(services.map((service) => [service.name, service.path])).toEqual([
      ['AI Automations', '/services/automations/'],
      ['Full-Stack Development', '/services/full-stack/'],
      ['Software Factory', '/services/factory/'],
      ['Consulting', '/services/consulting/'],
    ]);
  });

  it.each(services)('$name has a page at $path, titled with the same name', (service) => {
    expect(service.path).toBe(`/services/${service.slug}/`);
    const page = readFileSync(repoFile(`src/pages/services/${service.slug}.astro`), 'utf8');
    expect(page).toContain(`title="${service.name}"`);
  });

  it('has no service page outside the lineup', () => {
    const pages = readdirSync(repoFile('src/pages/services')).filter((file) => file !== 'index.astro');
    expect(pages.sort()).toEqual(services.map((service) => `${service.slug}.astro`).sort());
  });

  // Each surface maps over the shared list and spells out no service link of its own, so none can name a different lineup.
  it.each([
    'src/pages/services/index.astro',
    'src/components/home/ServicesPreview.astro',
    'src/components/layout/Footer.astro',
    'src/pages/contact.astro',
  ])('%s takes its services from src/data/services.ts', (path) => {
    const source = readFileSync(repoFile(path), 'utf8');
    expect(source).toContain("import { services");
    expect(source).toContain("from '@/data/services'");
    expect(source).toContain('services.map((service) =>');
    expect(source).not.toMatch(/href: '\/services\//);
  });

  it('finds a service by its page path, with or without the trailing slash', () => {
    expect(serviceForPath('/services/factory/')?.name).toBe('Software Factory');
    expect(serviceForPath('/services/factory')?.name).toBe('Software Factory');
    expect(serviceForPath('/services/')).toBeUndefined();
    expect(serviceForPath('/services/operations-ai/')).toBeUndefined();
  });

  it.each(['operations-ai', 'custom-automations'])('merges /services/%s into /services/automations with a redirect', (slug) => {
    expect(existsSync(repoFile(`src/pages/services/${slug}.astro`))).toBe(false);
    const redirects = readFileSync(repoFile('public/_redirects'), 'utf8');
    expect(redirects).toContain(`/services/${slug} /services/automations/ 301`);
    expect(redirects).toContain(`/services/${slug}/ /services/automations/ 301`);
  });

  it.each([
    'src/components/home/ProductSpotlight.astro',
    'src/pages/portfolio/automate-it.astro',
    'src/pages/contact.astro',
  ])('%s no longer links the merged pages', (path) => {
    const source = readFileSync(repoFile(path), 'utf8');
    expect(source).not.toMatch(/operations-ai|custom-automations/);
  });

  it('gives the Software Factory a services page that links its case study', () => {
    const page = readFileSync(repoFile('src/pages/services/factory.astro'), 'utf8');
    expect(page).toContain('title="Software Factory"');
    expect(page).toContain('href="/portfolio/factory"');
    expect(existsSync(repoFile('public/images/blog/pironman-fleet.jpg'))).toBe(true);
  });
});

describe('service pages', () => {
  const pages = ['automations', 'full-stack', 'factory', 'consulting'].map(
    (slug) => [slug, readFileSync(repoFile(`src/pages/services/${slug}.astro`), 'utf8')] as const,
  );

  it.each(pages)('%s links case studies that exist', (_slug, source) => {
    const caseStudies = [...source.matchAll(/href(?::|=)\s*['"]\/portfolio\/([a-z-]+)['"]/g)].map((m) => m[1]);
    expect(caseStudies.length).toBeGreaterThan(0);
    for (const name of caseStudies) expect(existsSync(repoFile(`src/pages/portfolio/${name}.astro`))).toBe(true);
  });

  // Each service's picture is listed in src/data/service-art.ts; service-art.test.ts checks the files.
  it.each(pages)('%s names no hero image or icon of its own', (_slug, source) => {
    expect(source).not.toMatch(/heroImage=|\bicon=/);
  });

  it.each(['development.png', 'consulting.png', 'custom-automations.png', 'code-review.png', 'services.png'])(
    'no longer ships the off-brand or unused %s',
    (file) => {
      expect(existsSync(repoFile(`public/images/pages/${file}`))).toBe(false);
    },
  );

  it('offers consulting in plain language, without investor due diligence', () => {
    const consulting = readFileSync(repoFile('src/pages/services/consulting.astro'), 'utf8');
    expect(consulting).toContain('Find out where AI fits in your business');
    expect(consulting).not.toMatch(/due diligence/i);
  });

  it('refuses to build a service page the lineup does not list, so llms.txt and the JSON-LD cannot miss one', () => {
    const layout = readFileSync(repoFile('src/layouts/ServicePage.astro'), 'utf8');
    expect(layout).toContain('const service = serviceForPath(Astro.url.pathname);');
    expect(layout).toMatch(/if \(service\?\.name !== title\) \{\s+throw new Error/);
  });

  it('shares a layout that shows case studies and has no fill-in-the-blank copy', () => {
    const layout = readFileSync(repoFile('src/layouts/ServicePage.astro'), 'utf8');
    expect(layout).toContain('{examples.map((example) => (');
    expect(layout).not.toContain('Why Choose Us');
    expect(layout).not.toContain('title.toLowerCase()');
  });
});

describe('AI Automations copy', () => {
  const page = readFileSync(repoFile('src/pages/services/automations.astro'), 'utf8');

  it('says an automation ranges from a daily social media post to a custom data pipeline', () => {
    expect(page).toContain('daily social media post');
    expect(page).toContain('custom data pipeline');
    for (const path of ['src/pages/services/index.astro', 'src/data/services.ts']) {
      const card = readFileSync(repoFile(path), 'utf8');
      expect(card).toContain('daily social media post');
      expect(card).toContain('custom data pipeline');
    }
  });

  it("tells Olympia's pipeline from a client's needs to a program in Dropbox", () => {
    expect(page).toContain("starts with a client's workout needs");
    expect(page).toContain("published to Olympia's Dropbox");
  });

  it('describes what qualifies and what we have automated, not a list of deliverables', () => {
    expect(page).toContain('featuresTitle="What Can Be Automated"');
    expect(page).toContain('examplesTitle="What We\'ve Automated"');
    for (const promise of ['discovery session', 'Training and handoff', "We'll set it up", 'Chatbot']) {
      expect(page).not.toContain(promise);
    }
  });

  it('keeps the default section headings for the other service pages', () => {
    const layout = readFileSync(repoFile('src/layouts/ServicePage.astro'), 'utf8');
    expect(layout).toContain(`featuresTitle = "What's Included"`);
    expect(layout).toContain("examplesTitle = 'Case Studies'");
  });
});
