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

/**
 * Component folders that are on the Midnight Rooftop theme. Add a folder here
 * when you restyle the components in it.
 */
const THEMED_COMPONENTS = ['src/components/ui', 'src/components/layout'];

/**
 * Pages and layouts that are neither restyled nor marked legacy-light yet.
 * Take a file off this list when you restyle it; the list should end up empty.
 */
const PENDING = [
  // Has a dark page of its own (chrome="none"), in the old palette.
  'src/pages/links.astro',
  'src/layouts/ServicePage.astro',
  'src/pages/services/index.astro',
  'src/pages/services/automations.astro',
  'src/pages/services/consulting.astro',
  'src/pages/services/factory.astro',
  'src/pages/services/full-stack.astro',
];

const pages = [...astroFiles('src/pages'), ...astroFiles('src/layouts')].filter((path) => path !== 'src/layouts/BaseLayout.astro');
const legacy = pages.filter((path) => read(path).includes('legacy-light'));
const themed = [
  ...pages.filter((path) => !legacy.includes(path) && !PENDING.includes(path)),
  ...THEMED_COMPONENTS.flatMap(astroFiles),
];

describe('Midnight Rooftop tokens', () => {
  const config = read('tailwind.config.mjs');
  const tokens = config.slice(config.indexOf('// ---- Midnight Rooftop'), config.indexOf('// ---- Legacy'));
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
    expect(themed).toContain('src/pages/index.astro');
    expect(themed).toContain('src/components/ui/Button.astro');
    expect(themed).toContain('src/components/layout/Footer.astro');
  });

  it.each(themed)('%s uses the theme tokens, not the old palette', (path) => {
    expect(read(path).match(oldPalette)?.[0]).toBeUndefined();
  });

  it.each(themed)('%s has no emoji icon, gradient text or blurred blob', (path) => {
    const source = read(path);
    expect(source.match(emoji)?.[0]).toBeUndefined();
    expect(source).not.toMatch(/gradient-text|bg-clip-text|chip-brand|bg-brand-gradient|blur-(?:2xl|3xl)/);
  });

  it.each(PENDING)('%s is still waiting to be restyled', (path) => {
    // A file that is restyled or deleted has to come off the list.
    expect(existsSync(join(root, path))).toBe(true);
    expect(read(path)).not.toContain('legacy-light');
  });

  it('keeps the old light ground only for pages that ask for it', () => {
    const layout = read('src/layouts/BaseLayout.astro');
    expect(layout).toContain("bodyClass !== 'bg-white' && bodyClass");
    expect(read('src/styles/global.css')).toContain('body.legacy-light {');
  });
});

describe('shared components', () => {
  const guide = read('docs/theme.md');

  it.each(THEMED_COMPONENTS.flatMap(astroFiles))('%s is described in docs/theme.md', (path) => {
    const name = path.split('/').pop()!.replace('.astro', '');
    expect(guide).toContain(`\`${name}\``);
  });

  it('draws the skyline as an svg, never a section, so click tracking still finds the first and last section', () => {
    const skyline = read('src/components/ui/Skyline.astro');
    expect(skyline).toMatch(/^<svg/m);
    expect(skyline).not.toMatch(/<section/);
    expect(skyline).toContain('aria-hidden="true"');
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

  it('keeps the old button and heading props working for pages not yet restyled', () => {
    const button = read('src/components/ui/Button.astro');
    expect(button).toContain("variant?: 'primary' | 'secondary' | 'accent' | 'ghost'");
    expect(button).toContain("size?: 'sm' | 'md' | 'lg'");
    const css = read('src/styles/global.css');
    for (const name of ['.btn-primary', '.btn-accent', '.card {', '.gradient-text', '.chip-brand']) expect(css).toContain(name);
  });
});

describe('scenes', () => {
  const source = read('src/data/scenes.ts');
  const files = [...source.matchAll(/from '\.\.\/assets\/images\/scenes\/([^']+)'/g)].map((m) => m[1]);

  it('imports each scene once', () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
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
    const importers = [...astroFiles('src'), 'src/data/service-art.ts'].filter(
      (path) => existsSync(join(root, path)) && /images\/scenes\//.test(read(path)),
    );
    expect(importers).toEqual([]);
  });
});
