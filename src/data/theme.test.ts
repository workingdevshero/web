import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');

/** Every .astro file under a folder, as repo-relative paths. */
function astroFiles(folder: string): string[] {
  return readdirSync(join(root, folder)).flatMap((name) => {
    const path = `${folder}/${name}`;
    if (statSync(join(root, path)).isDirectory()) return astroFiles(path);
    return name.endsWith('.astro') ? [path] : [];
  });
}

/** The components every page is built from. Each one is described in docs/theme.md. */
const SHARED_COMPONENTS = ['src/components/ui', 'src/components/layout'];

/**
 * Component folders that are on the Midnight Rooftop theme. Add a folder here
 * when you restyle the components in it.
 */
const THEMED_COMPONENTS = [
  ...SHARED_COMPONENTS,
  'src/components/home',
  'src/components/services',
  'src/components/portfolio',
  'src/components/blog',
  'src/components/links',
];

/** Every page and layout is on the theme, and so is every folder in THEMED_COMPONENTS. */
const pages = [...astroFiles('src/pages'), ...astroFiles('src/layouts')].filter((path) => path !== 'src/layouts/BaseLayout.astro');
const themed = [...pages, ...THEMED_COMPONENTS.flatMap(astroFiles)];

describe('Midnight Rooftop tokens', () => {
  const config = read('tailwind.config.mjs');
  const tokens = config.slice(config.indexOf('// ---- Midnight Rooftop'), config.indexOf('fontFamily:'));
  const guide = read('docs/theme.md');

  it('keeps the plum grounds, cream and lilac type, and gold the prototype was approved with', () => {
    for (const hex of ['#180b26', '#22102f', '#28153c', '#2d1941', '#100617', '#f6ecd4', '#ddd0ee', '#b5a6cd', '#c4b5fd', '#f6bd4b']) {
      expect(tokens).toContain(`'${hex}'`);
    }
  });

  it('lists every token color in docs/theme.md, so the guide cannot drift from the config', () => {
    const colors = [...tokens.matchAll(/'(#[0-9a-f]{6})'/g)].map((m) => m[1]);
    expect(colors.length).toBeGreaterThan(10);
    for (const hex of colors) expect(guide).toContain(hex);
  });

  it('sets headings in the self-hosted Bricolage Grotesque and body text in Instrument Sans', () => {
    expect(config).toMatch(/sans: \['Instrument Sans'/);
    expect(config).toMatch(/heading: \['Bricolage Grotesque'/);
    const css = read('src/styles/global.css');
    expect(css).toContain("url('/fonts/BricolageGrotesque-ExtraBold.woff2')");
    expect(css).toContain('family=Instrument+Sans');
    expect(existsSync(join(root, 'public/fonts/BricolageGrotesque-ExtraBold.woff2'))).toBe(true);
  });

  it('gives every focusable element a visible gold focus ring, and drops motion on request', () => {
    const css = read('src/styles/global.css');
    expect(css).toMatch(/:focus-visible \{\s+outline: 2px solid var\(--gold\);/);
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('themed files', () => {
  // Tailwind's own palette and the site's old tokens: a themed file uses night, cream, soft, muted, lilac, gold and line.
  const oldPalette =
    /(?<![\w-])(?:bg|text|border|from|via|to|ring|fill|stroke|divide|outline|decoration|shadow|placeholder)-(?:white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|primary|secondary|accent|dark|hero|brand)(?![\w])/;
  // The copyright, registered and trademark signs count as pictographs but are not icons.
  const emoji = /(?![©®™])\p{Extended_Pictographic}/u;

  it('finds the restyled files', () => {
    for (const path of [
      'src/pages/index.astro',
      'src/pages/services/index.astro',
      'src/pages/services/automations.astro',
      'src/layouts/ServicePage.astro',
      'src/components/ui/Button.astro',
      'src/components/layout/Footer.astro',
      'src/components/home/Hero.astro',
      'src/components/services/ServiceArt.astro',
    ]) {
      expect(themed).toContain(path);
    }
  });

  it.each(themed)('%s uses the theme tokens, not the old palette', (path) => {
    expect(read(path).match(oldPalette)?.[0]).toBeUndefined();
  });

  it.each(themed)('%s has no emoji icon, gradient text or blurred blob', (path) => {
    const source = read(path);
    expect(source.match(emoji)?.[0]).toBeUndefined();
    expect(source).not.toMatch(/gradient-text|bg-clip-text|chip-brand|bg-brand-gradient|blur-(?:2xl|3xl)/);
  });

  it('has no page left on the old light ground, and no old palette to go back to', () => {
    for (const path of [...pages, 'src/layouts/BaseLayout.astro', 'src/styles/global.css']) {
      expect(read(path)).not.toMatch(/legacy-light|bodyClass/);
    }
    const config = read('tailwind.config.mjs');
    expect(config).not.toMatch(/^\s+(?:primary|secondary|accent|dark|hero|brand): \{/m);
    expect(config).not.toContain('brand-gradient');
  });
});

describe('shared components', () => {
  const guide = read('docs/theme.md');

  it.each(SHARED_COMPONENTS.flatMap(astroFiles))('%s is described in docs/theme.md', (path) => {
    const name = path.split('/').pop()!.replace('.astro', '');
    expect(guide).toContain(`\`${name}\``);
  });

  it('draws the skyline as an svg, never a section, so click tracking still finds the first and last section', () => {
    const skyline = read('src/components/ui/Skyline.astro');
    expect(skyline).toMatch(/^<svg/m);
    expect(skyline).not.toMatch(/<section/);
    expect(skyline).toContain('aria-hidden="true"');
  });

  it('gives the skyline the box its drawing is made for: as wide as the screen, as tall as the drawing, sliced to fit', () => {
    // src/lib/skyline.test.ts works out from these what a screen crops. A box of any other shape would magnify the row.
    const skyline = read('src/components/ui/Skyline.astro');
    expect(skyline).toContain('const drawing = skyline(seed, { height });');
    expect(skyline).toContain('viewBox={`${drawing.x} 0 ${drawing.width} ${drawing.height}`}');
    expect(skyline).toContain('height={drawing.height}');
    expect(skyline).toContain('preserveAspectRatio="xMidYMax slice"');
    expect(read('src/styles/global.css')).toMatch(/\.skyline \{[^}]*\bwidth: 100%;/);
  });

  it("tucks a closing band under the footer's skyline by that skyline's own height", () => {
    const height = read('src/components/layout/Footer.astro').match(/<Skyline [^>]*\bheight=\{(\d+)\}/)![1];
    const css = read('src/styles/global.css');
    expect(css).toContain(`--skyline-h: ${height}px;`);
    expect(css).toMatch(/\.tuck-skyline \{\s+margin-bottom: calc\(-1 \* var\(--skyline-h\)\);/);
  });

  it.each(['src/components/layout/PageHero.astro', 'src/components/layout/SceneBand.astro'])(
    '%s renders a section, to sit directly under main',
    (path) => {
      expect(read(path)).toMatch(/^<section/m);
    },
  );

  it('lists the same links in the desktop header and the phone menu', () => {
    const header = read('src/components/layout/Header.astro');
    expect(header).toContain('<Navigation />');
    expect(header).toContain('<Navigation variant="panel" />');
    const navigation = read('src/components/layout/Navigation.astro');
    expect(navigation.match(/navItems\.map\(/g)).toHaveLength(2);
    expect(navigation.match(/href="\/contact"/g)).toHaveLength(2);
  });

  it('can keep the foot of a SceneBand picture clear of the footer skyline', () => {
    const band = read('src/components/layout/SceneBand.astro');
    expect(band).toContain('clearSkyline?: boolean');
    expect(band).toContain("{ 'scene-band-clear': clearSkyline }");
    // The picture ends where the skyline starts, and the band is tall enough for all of it.
    expect(band).toContain('height: calc(100% - var(--skyline-h))');
    expect(band).toContain('min-height: calc(62vw * 9 / 16 + var(--skyline-h))');
    expect(read('src/styles/global.css')).toContain('section.scene-band.scene-band-flush.scene-band-clear .scene-band-art');
  });

  // The coffee mug sits at the foot of the scene, where the skyline would hide it (#68).
  it.each(['src/components/home/NewsletterCTA.astro', 'src/pages/newsletter.astro'])(
    '%s keeps the coffee mug clear of the skyline',
    (path) => {
      expect(read(path)).toMatch(/<SceneBand scene=\{scenes\.coffee\}[^>]*\bclearSkyline\b/);
    },
  );

  it('has one name for each button, with the old aliases and light-page classes removed', () => {
    const button = read('src/components/ui/Button.astro');
    expect(button).toContain("variant?: 'primary' | 'secondary' | 'ghost'");
    expect(button).toContain("size?: 'sm' | 'md' | 'lg'");
    const css = read('src/styles/global.css');
    for (const name of ['.btn-primary', '.btn-accent', '.card {', '.gradient-text', '.chip-brand']) expect(css).not.toContain(name);
  });
});

describe('scenes', () => {
  const source = read('src/data/scenes.ts');
  const files = [...source.matchAll(/from '\.\.\/assets\/images\/scenes\/([^']+)'/g)].map((m) => m[1]);

  it('imports each scene once', () => {
    expect(files.length).toBeGreaterThanOrEqual(6);
    expect(new Set(files).size).toBe(files.length);
  });

  it.each(files)('%s is a 2x master, 16:9 and at least 2560 pixels wide', async (file) => {
    const { width, height } = await sharp(join(root, 'src/assets/images/scenes', file)).metadata();
    expect(width).toBeGreaterThanOrEqual(2560);
    expect(width! * 9).toBe(height! * 16);
  });

  it('lists every scene in the folder, with alt text', () => {
    const folder = readdirSync(join(root, 'src/assets/images/scenes')).filter((name) => !name.startsWith('.'));
    expect(folder.sort()).toEqual([...files].sort());
    expect(source.match(/alt: '[^']{20,}'/g)).toHaveLength(files.length);
  });

  it('leaves out the home hero scene and the one Bobby rejected', () => {
    expect(source).not.toMatch(/01-midnight|17-docs-rain/);
  });

  it('is the only place a scene is imported, so a master can be swapped without touching markup', () => {
    const importers = [...astroFiles('src'), 'src/data/service-art.ts', 'src/data/screens.ts'].filter(
      (path) => /images\/scenes\//.test(read(path)),
    );
    expect(importers).toEqual([]);
  });
});

describe('app screenshots', () => {
  const source = read('src/data/screens.ts');
  const files = [...source.matchAll(/from '\.\.\/assets\/images\/screens\/([^']+)'/g)].map((m) => m[1]);

  it('imports each screenshot once, with alt text that says what the screen shows', () => {
    expect(files.length).toBeGreaterThanOrEqual(4);
    expect(new Set(files).size).toBe(files.length);
    const folder = readdirSync(join(root, 'src/assets/images/screens')).filter((name) => !name.startsWith('.'));
    expect(folder.sort()).toEqual([...files].sort());
    // One for each import, and one for the dashboard under public/.
    expect(source.match(/alt: "[^"]{20,}"/g)).toHaveLength(files.length + 1);
  });

  it('is the only place a screenshot is imported', () => {
    const importers = astroFiles('src').filter((path) => /images\/screens\//.test(read(path)));
    expect(importers).toEqual([]);
  });

  it('describes the Supermog dashboard at its real size', async () => {
    const [, path, width, height] = source.match(/src: '(\/images\/[^']+)',\n  width: (\d+),\n  height: (\d+),/)!;
    const meta = await sharp(join(root, 'public', path)).metadata();
    expect({ width: meta.width, height: meta.height }).toEqual({ width: Number(width), height: Number(height) });
  });

  it('frames a light screenshot as a lit window wherever one is shown', () => {
    const panel = read('src/components/ui/ScreenPanel.astro');
    expect(panel).toMatch(/<LitWindow\s+tone="lit"/);
    // A dark video in the panel's media slot needs no lamplight: it gets the dim frame.
    expect(panel).toMatch(/\{hasMedia \? \(\s+<LitWindow tone="dim" class="screen-panel-shot screen-panel-shot-media" ratio=\{ratio\}>\s+<slot name="media" \/>/);
    // The video's frame stops at the panel's edge, so nothing is cut off and its middle stays in the middle.
    expect(panel).toMatch(/\.screen-panel :global\(\.screen-panel-shot-media\) \{\s+width: calc\(100% \+ var\(--panel-pad\)\);/);
    expect(read('src/styles/global.css')).toMatch(/\.panel \{[^}]*--panel-pad: clamp\(1\.5rem, 4vw, 3\.5rem\);\s+padding: var\(--panel-pad\);/);
    expect(read('src/components/home/PortfolioPreview.astro')).toMatch(/<div class:list=\{\['room-art'[^>]+>\s+<LitWindow\s+tone="lit"/);
  });
});

describe('home page', () => {
  const home = (name: string) => read(`src/components/home/${name}.astro`);

  it('keeps every section a direct child of main, for click tracking', () => {
    const page = read('src/pages/index.astro');
    expect(page).toMatch(/<BaseLayout[^>]*>\s+<Hero \/>\s+<ServicesPreview \/>\s+<ProductSpotlight \/>\s+<PortfolioPreview \/>\s+<BlogPreview \/>\s+<NewsletterCTA \/>\s+<\/BaseLayout>/);
    for (const name of ['Hero', 'ServicesPreview', 'ProductSpotlight', 'PortfolioPreview', 'BlogPreview']) {
      expect(home(name)).toMatch(/^<section/m);
    }
    // The newsletter is the page's last section: SceneBand renders it.
    expect(home('NewsletterCTA')).toMatch(/^<SceneBand/m);
  });

  it('runs the hero under the header and closes it with the skyline', () => {
    const hero = home('Hero');
    expect(hero).toContain('<section class="hero under-header">');
    expect(hero).toMatch(/<Skyline seed=\{\d+\} \/>\s+<\/section>/);
  });

  it('swaps the hero loops at the width its layout changes, and re-checks when motion preference changes', () => {
    const hero = home('Hero');
    expect(hero).toContain("matchMedia('(min-width: 1080px)').addEventListener('change', sync)");
    expect(hero).toContain('@media (min-width: 1080px)');
    expect(hero).toContain("reduceMotion.addEventListener('change', sync)");
    expect(hero).toContain('syncHeroVideos(videos, reduceMotion.matches)');
  });

  it('shows the newsletter with the coffee scene, not the old mascot', () => {
    const newsletter = home('NewsletterCTA');
    expect(newsletter).toMatch(/<SceneBand scene=\{scenes\.coffee\}[^>]*>/);
    expect(newsletter).not.toContain('hero-mascot');
    expect(newsletter).toContain('https://subscribe-forms.beehiiv.com/dbb5bf8a-5bf4-4e92-a1da-8db4384e52ff');
  });

  it('keeps the Beehiiv sign-up frame see-through, so no white shows around its rounded button', () => {
    const css = read('src/styles/global.css');
    // The site is color-scheme: dark and the form is a light page; a browser paints a frame of the other scheme on opaque white.
    expect(css).toMatch(/\n  color-scheme: dark;\n\}/);
    expect(css).toMatch(/iframe\.beehiiv-embed \{\s+color-scheme: light;\s+\}/);
    for (const path of ['src/components/home/NewsletterCTA.astro', 'src/pages/newsletter.astro']) {
      const frames = read(path).match(/<iframe\b[^>]*>/g)!;
      expect(frames).toHaveLength(1);
      expect(frames[0]).toContain('class="beehiiv-embed"');
    }
  });

  it('gives every featured project a screenshot', () => {
    const preview = home('PortfolioPreview');
    const projects = preview.match(/^    title: '/gm)!;
    expect(preview.match(/^    art: (?:screens\.\w+|supermogActivity),$/gm)).toHaveLength(projects.length);
  });

  it('frames blog pictures and their loops in a window', () => {
    expect(home('BlogPreview')).toMatch(/<LitWindow ratio="16 \/ 9">[\s\S]+<PostMedia/);
  });
});
