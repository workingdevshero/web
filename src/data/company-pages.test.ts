import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

/**
 * The company pages on Midnight Rooftop: about, team, contact, newsletter,
 * shop, privacy, terms and 404. src/data/theme.test.ts already keeps the old
 * palette, emoji and gradient text out of them; this file holds what is
 * particular to each page.
 */
const repoPath = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const read = (path: string) => readFileSync(repoPath(path), 'utf8');

const PAGES = ['about', 'team', 'contact', 'newsletter', 'shop', 'privacy', 'terms', '404'];
const source = Object.fromEntries(PAGES.map((name) => [name, read(`src/pages/${name}.astro`)]));

/** What a page puts inside BaseLayout, without comments. */
function body(name: string): string {
  const page = source[name];
  const start = page.indexOf('>', page.indexOf('<BaseLayout')) + 1;
  return page.slice(start, page.indexOf('</BaseLayout>')).replace(/<!--[\s\S]*?-->/g, '').trim();
}

/** The class names on the element that carries an attribute, such as data-contact-form. */
function classesOf(page: string, attribute: string): string[] {
  const tag = page.match(new RegExp(`<[a-z]+\\b[^>]*\\s${attribute}[\\s>][^>]*>|<[a-z]+\\b[^>]*\\s${attribute}>`))?.[0];
  if (!tag) throw new Error(`no element has ${attribute}`);
  return (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
}

describe('company pages', () => {
  it.each(PAGES)('%s is off the old light ground', (name) => {
    expect(source[name]).not.toContain('legacy-light');
  });

  it.each(PAGES)('%s starts with PageHero, which gives it its only h1, and ends with SceneBand', (name) => {
    expect(body(name)).toMatch(/^<PageHero\b/);
    expect(body(name)).toMatch(/<\/SceneBand>$/);
    expect(source[name]).not.toMatch(/<h1\b/);
  });

  it.each(PAGES)('%s keeps every section directly under main, for click tracking', (name) => {
    // BaseLayout's slot is <main>, so a direct child is indented two spaces.
    const sections = [...source[name].matchAll(/^( *)<section\b[^>]*>/gm)];
    for (const [tag, indent] of sections) {
      expect(indent).toBe('  ');
      expect(tag).toContain('class="section"');
    }
  });

  it.each(PAGES)('%s has a section between the page top and the closing band, or a band made to follow the skyline', (name) => {
    // PageHero's skyline is cut from the page ground, so a band on the raised ground right under it would not join up.
    const flush = /<SceneBand[^>]*class="[^"]*\bscene-band-flush\b/.test(source[name]);
    expect(flush).toBe(!/<section\b/.test(source[name]));
  });

  it('styles the band that follows the skyline in global.css, on the page ground', () => {
    const css = read('src/styles/global.css');
    const added = css.slice(css.indexOf('/* company pages */'));
    expect(added).toMatch(/section\.scene-band\.scene-band-flush \{\s+background: var\(--night-0\);\s+border-top: 0;/);
  });
});

describe('contact page', () => {
  const contact = source.contact;
  const hooks = ['data-contact-form', 'data-contact-error', 'data-contact-confirmation'];
  // Any of these on a hooked element beats the hidden attribute, so the script could no longer hide it (or show it).
  const display = /^(?:[\w-]+:)*(?:flex|inline-flex|grid|inline-grid|block|inline-block|inline|contents|table|flow-root|hidden)$/;

  it.each(hooks)('puts no display class on the element with %s, which is shown and hidden with the hidden attribute', (hook) => {
    expect(classesOf(contact, hook).filter((name) => display.test(name))).toEqual([]);
  });

  it('sets no display in its own styles either', () => {
    const styles = contact.slice(contact.lastIndexOf('<style>'));
    expect(styles).toContain('.contact-error');
    expect(styles).toContain('.contact-confirmation');
    expect(styles).not.toMatch(/\bdisplay\s*:/);
  });

  it.each(['name', 'email', 'company', 'service', 'message'])('labels the %s field and gives it the theme\'s field style', (id) => {
    expect(contact).toMatch(new RegExp(`<label for="${id}" class="field-label">`));
    const control = contact.match(new RegExp(`<(?:input|select|textarea)\\b[^>]*\\bid="${id}"[^>]*>`))?.[0] ?? '';
    expect(control).toContain(`name="${id}"`);
    expect(control).toMatch(/class="field(?: [^"]*)?"/);
  });

  it('has one gold button, the one that sends the message', () => {
    expect(contact.match(/btn-gold|variant="(?:primary|accent)"/g)).toHaveLength(1);
    expect(contact).toMatch(/<button\s+type="submit"\s+class="btn btn-gold[^"]*"\s*>\s*Send Message\s*<\/button>/);
  });

  it('styles the error in the alert color and keeps its email link', () => {
    expect(classesOf(contact, 'data-contact-error')).toContain('contact-error');
    expect(contact).toMatch(/\.contact-error \{[^}]*color: theme\('colors\.alert'\);/);
  });
});

describe('team page', () => {
  const team = source.team;
  const portraits = [...team.matchAll(/^import (\w+)Img from '@assets\/images\/team\/([^']+)';$/gm)].map((match) => ({
    member: match[1],
    file: match[2],
  }));

  it('shows six members, each with a portrait file that exists', () => {
    expect(portraits.map((portrait) => portrait.member)).toEqual(['bobby', 'dimitris', 'claudius', 'claudia', 'moses', 'neo']);
    for (const { file } of portraits) expect(existsSync(repoPath(`src/assets/images/team/${file}`))).toBe(true);
  });

  it.each(['bobby.jpg', 'dimitris.jpg', 'neo.jpg'])('uses the cast art for %s: a square on plum, 1024 pixels a side', async (file) => {
    expect(portraits.map((portrait) => portrait.file)).toContain(file);
    const { width, height } = await sharp(repoPath(`src/assets/images/team/${file}`)).metadata();
    expect([width, height]).toEqual([1024, 1024]);
  });

  it('puts all six in one grid and frames every portrait the same way', () => {
    expect(team.match(/class="rooms squad"/g)).toHaveLength(1);
    // One frame in the loop that draws every member: the same square LitWindow whichever style the art is in.
    expect(team.match(/<LitWindow\b/g)).toHaveLength(1);
    expect(team).toMatch(/<LitWindow\s+src=\{member\.avatar\}\s+alt=\{`Illustrated portrait of \$\{member\.name\}`\}\s+ratio="1 \/ 1"/);
    expect(team).not.toMatch(/<Image\b|<img\b/);
  });

  it('lays each card out as a grid of its own, since a .room only stacks', () => {
    // On a phone the portrait sits beside the name; without this the card falls back to .room's column.
    expect(team).toMatch(/\.squad-member \{[^}]*display: grid;[^}]*grid-template-columns: 7rem 1fr;/);
    expect(team).toMatch(/\.squad-intro \{[^}]*display: grid;[^}]*align-content: end;/);
  });

  it('keeps the agents under their own heading inside that grid', () => {
    expect(team).toMatch(/<div class="room squad-intro">\s*<h2 class="title-card">The Agents<\/h2>/);
    expect(team).toContain("heading: 'h2' as const");
    expect(team).toContain("heading: 'h3' as const");
  });

  it('links every member to their own site in a new tab', () => {
    const sites = [...team.matchAll(/href: '(https:\/\/[^']+)'/g)].map((match) => match[1]);
    expect(sites).toEqual([
      'https://github.com/bobbyg603',
      'https://github.com/DimitriosNossis',
      'https://claudius.blog',
      'https://claudia.cool',
      'https://moses.codes',
      'https://neo.engineer',
    ]);
    expect(team).toContain('<a href={member.href} target="_blank" rel="noopener noreferrer"');
  });
});

describe('team share card', () => {
  const card = read('scripts/og-card-team.html');
  const cardPortraits = [...card.matchAll(/<img src="\.\.\/src\/assets\/images\/team\/([^"]+)"/g)].map((match) => match[1]);
  const pagePortraits = [...source.team.matchAll(/from '@assets\/images\/team\/([^']+)'/g)].map((match) => match[1]);

  it('shows the same six portraits as the page, in the same order', () => {
    expect(cardPortraits).toHaveLength(6);
    expect(cardPortraits).toEqual(pagePortraits);
  });

  it('is the 1200 by 630 image the team page shares', async () => {
    expect(source.team).toContain('image="/og-team.png"');
    const { width, height } = await sharp(repoPath('public/og-team.png')).metadata();
    expect([width, height]).toEqual([1200, 630]);
  });
});

describe('about and newsletter art', () => {
  it('shows scenes where the old mascot and newsletter illustration were', () => {
    expect(source.about).not.toMatch(/hero-mascot|<Image\b|<img\b/);
    expect(source.about).toContain('scene={scenes.capeOnDusk}');
    expect(source.newsletter).not.toMatch(/images\/pages|<img\b/);
    expect(source.newsletter).toContain('<SceneBand scene={scenes.coffee}');
  });

  it('no longer ships the old mascot or the off-brand newsletter illustration', () => {
    expect(existsSync(repoPath('src/assets/images/hero-mascot.png'))).toBe(false);
    expect(existsSync(repoPath('public/images/pages/newsletter.png'))).toBe(false);
  });

  it('keeps the Beehiiv form on the newsletter page, framed as a lit window', () => {
    expect(source.newsletter).toContain('src="https://subscribe-forms.beehiiv.com/dbb5bf8a-5bf4-4e92-a1da-8db4384e52ff"');
    expect(source.newsletter).toMatch(/<div class="lit-window lit-window-lit lit-window-sm">\s*<iframe/);
  });

  it('names the form for a screen reader, which cannot see into the frame', () => {
    expect(source.newsletter).toMatch(/<iframe[^>]*\stitle="Newsletter sign-up form"/);
  });
});

describe('shop page', () => {
  const shop = source.shop;
  const products = [...shop.matchAll(/image: '([^']+)',\s+size: (\d+),\s+href: '([^']+)'/g)].map((match) => ({
    image: match[1],
    size: Number(match[2]),
    href: match[3],
  }));

  it('lists three products, each linking to its Etsy listing', () => {
    expect(products).toHaveLength(3);
    for (const { href } of products) expect(href).toMatch(/^https:\/\/www\.etsy\.com\/listing\/\d+\//);
    expect(shop).toContain('href="https://www.etsy.com/shop/workingdevshero"');
  });

  it('gives each photo its real size, so the page does not shift as it loads', async () => {
    for (const { image, size } of products) {
      const { width, height } = await sharp(repoPath(`public${image}`)).metadata();
      expect([width, height]).toEqual([size, size]);
    }
  });

  it('frames the light product photos as lit windows', () => {
    expect(shop).toMatch(/<LitWindow\s+tone="lit"\s+small\s+src=\{product\.image\}\s+alt=\{product\.name\}/);
  });
});

describe('legal pages', () => {
  it.each(['privacy', 'terms'])('%s sets its text in the long-form column', (name) => {
    expect(source[name]).toContain('<div class="wrap-prose prose prose-rooftop">');
    expect(source[name]).toContain('Last updated: December 27, 2025');
  });

  it.each(['privacy', 'terms'])('%s closes on how to contact us, with both links', (name) => {
    const band = source[name].slice(source[name].indexOf('<SceneBand'));
    expect(band).toContain('<h2 class="title-section">Contact Us</h2>');
    expect(band).toContain('href="mailto:bobby@workingdevshero.com"');
    expect(band).toContain('href="/contact"');
  });
});

describe('404 page', () => {
  it('names the error, and offers the way home, the blog and the main pages', () => {
    const page = source['404'];
    expect(page).toContain("crumbs={[{ label: '404' }]}");
    for (const href of ['/', '/blog', '/services', '/portfolio', '/about', '/contact']) expect(page).toContain(`href="${href}"`);
    expect(page).toContain('scene={scenes.greenGlow}');
  });
});
