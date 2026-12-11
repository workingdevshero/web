import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { topLevelBoxes } from '../lib/mp4';
import { serviceArt } from './service-art';
import { services, type ServiceSlug } from './services';

const repoFile = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const read = (path: string) => readFileSync(repoFile(path), 'utf8');

/** The file a service's scene comes from, as a repo path. Under vitest an imported image is its path from the project root. */
const sceneFile = (slug: ServiceSlug) => String(serviceArt[slug].scene.src).replace(/^\//, '');

describe('service data', () => {
  const source = read('src/data/services.ts');

  it('has no emoji icons: each service is shown with a scene', () => {
    expect(source).not.toMatch(/\bicon\b/);
    expect(source.match(/\p{Extended_Pictographic}/u)?.[0]).toBeUndefined();
    for (const service of services) expect(service).not.toHaveProperty('icon');
  });

  it('has a scene for every service, and for nothing else', () => {
    expect(Object.keys(serviceArt).sort()).toEqual(services.map((service) => service.slug).sort());
  });
});

describe('service art', () => {
  it('shows each service with the Heroic Lofi scene chosen for it', () => {
    expect(Object.fromEntries(services.map((service) => [service.name, sceneFile(service.slug)]))).toEqual({
      'AI Automations': 'src/assets/images/scenes/14-on-call.jpg',
      'Full-Stack Development': 'src/assets/images/scenes/04-city-lights.jpg',
      'Software Factory': 'src/assets/images/scenes/06-lair.jpg',
      Consulting: 'src/assets/images/scenes/13-street.jpg',
    });
  });

  it.each(services)('$name: its scene is a 2x master in the repo, with alt text', async (service) => {
    const file = repoFile(sceneFile(service.slug));
    expect(existsSync(file)).toBe(true);
    expect((await sharp(file).metadata()).width).toBeGreaterThanOrEqual(2560);
    expect(serviceArt[service.slug].scene.alt.length).toBeGreaterThan(20);
  });

  it('gives no two services the same scene', () => {
    const files = services.map((service) => sceneFile(service.slug));
    expect(new Set(files).size).toBe(files.length);
  });

  // One mapping, three surfaces: a service looks the same wherever it appears.
  it.each([
    ['the home page', 'src/components/home/ServicesPreview.astro', '<ServiceArt slug={service.slug}'],
    ['/services', 'src/pages/services/index.astro', '<ServiceArt slug={service.slug}'],
    ['its own page', 'src/layouts/ServicePage.astro', 'scene={art.scene}'],
  ])('is what %s shows for each service', (_surface, path, usage) => {
    const source = read(path);
    expect(source).toContain(usage);
    // No surface picks a picture of its own.
    // The one scene a surface may name is its closing band's: dawn on /services, the bus stop on a service's page.
    expect(source).not.toMatch(/scenes\.(?!(?:dawn|busStop)\b)\w+|screens\.|supermogActivity/);
  });

  it('closes every service page on the bus stop scene, above Tell Us What You Need', () => {
    expect(read('src/layouts/ServicePage.astro')).toMatch(/<SceneBand scene=\{scenes\.busStop\} scenePosition="0% center">\s+<h2 class="title-section">\s+Tell Us What You Need/);
    expect(read('src/data/scenes.ts')).toMatch(/busStop: \{\n    src: busStop,\n    alt: '[^']*bus shelter[^']*',/);
  });

  it('reads the scene from service-art.ts in the card and at the top of the page', () => {
    expect(read('src/components/services/ServiceArt.astro')).toContain('const { scene } = serviceArt[slug];');
    expect(read('src/layouts/ServicePage.astro')).toContain('const art = serviceArt[service.slug];');
  });

  it.each(services)('$name: its page names no hero image or icon of its own', (service) => {
    const page = read(`src/pages/services/${service.slug}.astro`);
    expect(page).not.toMatch(/\bicon=|heroImage=/);
  });

  it('never opens a service page with a screenshot', () => {
    const layout = read('src/layouts/ServicePage.astro');
    expect(layout).not.toContain('slot="media"');
    expect(layout).not.toContain('LitWindow');
  });

  it('keeps the Supermog dashboard for Featured Work and lower on the Software Factory page', () => {
    expect(read('src/components/home/PortfolioPreview.astro')).toMatch(
      /title: 'Software Factory',[\s\S]+?href: '\/portfolio\/factory',\n    art: supermogActivity,/,
    );
    const page = read('src/pages/services/factory.astro');
    expect(page).toMatch(/<ServicePage[\s\S]+>\s+<!-- Case study -->\s+<section class="section">[\s\S]+<ScreenPanel\s+src=\{supermogActivity\.src\}/);
  });
});

describe("the Software Factory page's loop", () => {
  const { video } = serviceArt.factory;
  if (!video) throw new Error('expected the lair scene to have its loop');
  const HERO = read('src/components/layout/PageHero.astro');

  it('belongs to the lair scene, and no other service has one', () => {
    expect(sceneFile('factory')).toContain('06-lair');
    expect(services.filter((service) => serviceArt[service.slug].video).map((service) => service.slug)).toEqual(['factory']);
  });

  it('is silent H.264 that starts playing before it finishes downloading, under 1 MB', () => {
    const mp4 = readFileSync(repoFile(`public${video.src}`));
    expect(mp4.includes('avc1', 0, 'latin1')).toBe(true);
    expect(mp4.includes('mp4a', 0, 'latin1')).toBe(false);
    const boxes = topLevelBoxes(mp4);
    expect(boxes.indexOf('moov')).toBeLessThan(boxes.indexOf('mdat'));
    expect(mp4.length).toBeLessThanOrEqual(1024 * 1024);
  });

  it('starts from a poster in public/ that is the size of the loop', async () => {
    const meta = await sharp(repoFile(`public${video.poster}`)).metadata();
    expect({ width: meta.width, height: meta.height }).toEqual({ width: 1280, height: 720 });
  });

  it('costs nothing until it is played', () => {
    const tag = HERO.match(/<video[\s\S]*?>/)?.[0];
    expect(tag).toMatch(/\bmuted\b/);
    expect(tag).toMatch(/\bloop\b/);
    expect(tag).toMatch(/\bplaysinline\b/);
    expect(tag).toContain('preload="none"');
    // A poster attribute is fetched even while the video is hidden, so the first frame comes from the <picture>.
    expect(tag).not.toContain('poster');
    expect(HERO).toContain('syncHeroVideos(videos, reduceMotion.matches)');
  });

  it('is shown only on wide screens and never for reduced motion, where the still stays', () => {
    const media = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';
    // Hidden by default, shown under one media query, and the <picture> swaps the still for the loop's first frame under the same one.
    expect(HERO).toMatch(/\.page-art video \{\s+display: none;\s+\}/);
    expect(HERO).toMatch(new RegExp(`@media ${media.replace(/[()]/g, '\\$&')} \\{\\s+\\.page-art video \\{\\s+display: block;`));
    expect(HERO).toContain(`const LOOP_MEDIA = '${media}';`);
    expect(HERO).toContain('<source media={LOOP_MEDIA} srcset={sceneVideo.poster} />');
  });
});
