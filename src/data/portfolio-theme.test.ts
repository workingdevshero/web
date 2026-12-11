import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { caseStudies } from './case-studies';

const repoFile = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');

const folder = 'src/pages/portfolio';
const files = readdirSync(fileURLToPath(new URL(`../../${folder}`, import.meta.url))).filter((name) => name.endsWith('.astro'));
const pages = files.map((name) => ({ name, source: repoFile(`${folder}/${name}`) }));
const studies = caseStudies.map((study) => {
  const slug = study.path.match(/^\/portfolio\/([a-z-]+)\/$/)![1];
  return { ...study, slug, source: repoFile(`${folder}/${slug}.astro`) };
});

/** The part of a page between `<BaseLayout …>` and `</BaseLayout>`, without its comments. */
function body(source: string): string {
  const inside = source.match(/<BaseLayout[^>]*>\n([\s\S]*)<\/BaseLayout>/)![1];
  return inside.replace(/<!--[\s\S]*?-->/g, '');
}

describe('portfolio pages on Midnight Rooftop', () => {
  it('covers the index and every case study', () => {
    expect(files).toContain('index.astro');
    expect(files).toHaveLength(caseStudies.length + 1);
  });

  it.each(pages)('$name is off the old light ground', ({ source }) => {
    expect(source).not.toContain('legacy-light');
    expect(source).not.toMatch(/bodyClass=/);
  });

  it.each(pages)('$name starts with PageHero and ends with SceneBand', ({ source }) => {
    expect(body(source)).toMatch(/^\s*<PageHero\b/);
    // Only the lightbox, which is a dialog and not a section, may follow the closing band.
    expect(body(source)).toMatch(/<\/SceneBand>\s*(?:<Lightbox \/>\s*)?$/);
    expect(source.match(/<PageHero\b/g)).toHaveLength(1);
    expect(source.match(/<SceneBand\b/g)).toHaveLength(1);
  });

  it.each(pages)('$name keeps every section a direct child of main, for click tracking', ({ source }) => {
    // Each of these renders a <section>. Directly under <BaseLayout> means two spaces of indentation.
    const openers = [...source.matchAll(/^( *)<(section|PageHero|SceneBand|CaseSection|BuiltWith)\b/gm)];
    expect(openers.length).toBeGreaterThanOrEqual(3);
    expect(openers.filter(([, indent]) => indent.length !== 2).map(([line]) => line)).toEqual([]);
  });

  it.each(pages)('$name has one gold button, in its closing band', ({ source }) => {
    expect(source.match(/variant="primary"/g)).toHaveLength(1);
    expect(source.slice(source.indexOf('<SceneBand'))).toContain('variant="primary"');
    expect(source).not.toMatch(/btn-gold|variant="accent"/);
  });

  it.each(pages)('$name frames every picture in a lit window', ({ source }) => {
    const pictures = source.match(/<(?:img|video|PostMedia)\b/g) ?? [];
    const framed = source.match(/<LitWindow\b[^>]*>\s*<(?:img|video|PostMedia)\b/g) ?? [];
    expect(framed).toHaveLength(pictures.length);
  });

  it.each(pages)('$name describes every picture', ({ source }) => {
    for (const [tag] of source.matchAll(/<(?:img|PostMedia)\b[^>]*>/g)) expect(tag).toMatch(/\balt="[^"]{10,}"/);
    for (const [tag] of source.matchAll(/<video\b[^>]*>/g)) expect(tag).toMatch(/\baria-label="[^"]{10,}"/);
  });

  it.each(pages)('$name brings no colors of its own', ({ source }) => {
    expect(source).not.toMatch(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(|hsla?\(/i);
    expect(source).not.toMatch(/fonts\.googleapis/);
  });
});

describe('case study pages', () => {
  it.each(studies)('$name is titled as on its card, with a crumb back to /portfolio', ({ name, source }) => {
    const hero = source.match(/<PageHero\b[\s\S]*?\n  >/)![0];
    expect(hero).toContain(`crumbs={[{ label: 'Portfolio', href: '/portfolio' }, { label: '${name}' }]}`);
    expect(hero.toLowerCase()).toContain(`title="${name.toLowerCase()}"`);
  });

  it.each(studies)('$name lays out its parts with CaseSection, and its text in prose-rooftop', ({ source }) => {
    expect(source).toContain("import CaseSection from '@components/portfolio/CaseSection.astro';");
    expect(source.match(/^  <CaseSection\b/gm)!.length).toBeGreaterThanOrEqual(3);
    expect(source).toContain('<div class="prose prose-rooftop">');
    // A bare `prose` would bring back the light theme's long-form colors.
    expect(source).not.toMatch(/(?<![\w-])prose(?![\w-])(?! prose-rooftop)/);
  });

  it('renders each part as a section of its own', () => {
    expect(repoFile('src/components/portfolio/CaseSection.astro')).toMatch(/^<section class="section case-section">/m);
    // BuiltWith is one such part.
    expect(repoFile('src/components/portfolio/BuiltWith.astro')).toMatch(/^<CaseSection title="Built with">/m);
  });
});

describe('portfolio index', () => {
  const index = repoFile(`${folder}/index.astro`);

  it('opens on the cathedral loop, with the picture lifted above the skyline', () => {
    expect(index).toMatch(/<PageHero\s+title="Our Work"[\s\S]*?scene=\{scenes\.keyboard\}\s+scenePosition="[^"]+"\s+sceneVideo=\{sceneLoops\.keyboard\}\s+sceneClear\s+\/>/);
    const hero = repoFile('src/components/layout/PageHero.astro');
    expect(hero).toContain("scene && sceneClear && 'page-top-clear'");
    // The section keeps its own height: the picture is lifted, and shown whole where 64% of the screen is wide enough for it.
    expect(hero).not.toMatch(/\.page-top-clear \{/);
    expect(hero).toMatch(/\.page-top-clear \.page-art \{\s+bottom: 5rem;/);
    // It stays inside a 1440-wide stage in the middle of the screen, so a wider screen keeps the layout of a 1440 one.
    expect(hero).toMatch(
      /@media \(min-width: 1320px\) \{\s+\.page-top-clear \.page-art \{\s+right: max\(0px, calc\(50% - 720px\)\);\s+width: auto;\s+aspect-ratio: 16 \/ 9;/,
    );
    // Past the stage its right edge is in view and dissolves like the left one.
    expect(hero).toMatch(/@media \(min-width: 1441px\) \{\s+\.page-top-clear \.page-art \{[^}]*#000 86%, transparent\)/);
    // The lift is less than the skyline's height, so roofs still stand in front of the picture's floor.
    expect(5 * 16).toBeLessThan(120);
    expect(hero).toMatch(/const \{[^}]*sceneClear = false, skylineSeed = 19 \} = Astro\.props;/);
  });
  const cards = [...index.matchAll(/^    href: '([^']+)',\n    art: (.+?),?\n(?:    frame: '(\w+)',\n)?/gm)];

  it('shows Automate It with its schedule, so two task boards do not sit side by side', () => {
    // Its card is next to the Software Factory's, whose picture is Supermog's board.
    for (const source of [index, repoFile('src/components/home/PortfolioPreview.astro')]) {
      expect(source).toMatch(/href: '\/portfolio\/automate-it',\n    art: screens\.automateItSchedule,/);
      expect(source).not.toContain('screens.automateItBoard');
    }
    expect(repoFile('src/data/screens.ts')).toMatch(/automateItSchedule: \{\n    src: automateItSchedule,\n    alt: "[^"]*schedule in month view[^"]*",/);
    // The board is still what the AI Automations page shows.
    expect(repoFile('src/pages/services/automations.astro')).toContain('screens.automateItBoard');
  });

  it('gives every card a picture', () => {
    expect(cards).toHaveLength(caseStudies.length);
    expect(index).toMatch(/<div class:list=\{\['room-art'[^>]+>\s+<LitWindow\b/);
  });

  it('shows the Olympia and Hey Bible phones over the same apps in a desktop browser, here and on the home page', () => {
    const home = repoFile('src/components/home/PortfolioPreview.astro');
    for (const source of [index, home]) {
      expect(source).toMatch(/art: screens\.olympiaSignIn,\n    (?:frame: 'phone'|phone: true),\n    behind: screens\.olympiaWeb,/);
      expect(source).toMatch(/art: screens\.heyBibleAudiobook,\n    (?:frame: 'phone'|phone: true),\n    behind: screens\.heyBibleWeb,/);
      expect(source).toMatch(/'room-art-duo'\]\}>/);
      expect(source).toMatch(/<Image class="room-art-behind" src=\{(?:project\.)?behind\.src\} alt=\{(?:project\.)?behind\.alt\}/);
    }
    // Behind the Olympia phone is the app itself, not its sign-in page. A leaderboard has names at one edge
    // and scores at the other, so it shows at its full width.
    expect(repoFile('src/data/screens.ts')).toMatch(/olympiaWeb: \{\n    src: olympiaWeb,\n    alt: "[^"]*leaderboard[^"]*sample athletes[^"]*",\n    fit: 'whole' as const,/);
    for (const source of [index, home]) {
      expect(source).toMatch(/class="room-art-behind"[^>]* data-fit=\{/);
    }
    expect(repoFile('src/styles/global.css')).toMatch(/\.room-art-duo > \.room-art-behind\[data-fit='whole'\] \{\s+width: 100%;/);
    const css = repoFile('src/styles/global.css');
    const behind = css.match(/\.room-art-duo > \.room-art-behind \{[^}]+\}/)![0];
    expect(Number(behind.match(/opacity: ([\d.]+);/)![1])).toBeLessThanOrEqual(0.5);
    // The phone stays above the desktop screen: the picture behind comes later in the markup.
    expect(css).toMatch(/\.room-art-duo > \.lit-window \{\s+position: relative;\s+z-index: 1;/);
  });

  it('shows the finished Revit model on the MCP Servers for Revit card, not a scene', () => {
    const card = cards.find((match) => match[1] === '/portfolio/mcp-servers-for-revit');
    expect(card?.[2]).toBe('screens.revitDataCenter');
    expect(card?.[3]).toBeUndefined();
  });

  it('shows the pictures the home page shows for the same projects', () => {
    const home = repoFile('src/components/home/PortfolioPreview.astro');
    const featured = [...home.matchAll(/^    href: '([^']+)',\n    art: ([\w.]+),\n    phone: (true|false),/gm)];
    expect(featured.length).toBeGreaterThanOrEqual(4);
    for (const [, href, art, phone] of featured) {
      const card = cards.find((match) => match[1] === href);
      expect(card?.[2]).toBe(art);
      expect(card?.[3] === 'phone').toBe(phone === 'true');
    }
  });

  it('shows the Supermog dashboard on the Software Factory card, in a lit window', () => {
    expect(index).toContain("href: '/portfolio/factory',\n    art: supermogActivity,\n  },");
    // A card with no `frame` is a light screenshot: tone="lit".
    expect(index).toContain("tone={frame === 'dark' || frame === 'scene' ? 'dim' : 'lit'}");
  });
});

describe('software factory case study media', () => {
  const page = repoFile(`${folder}/factory.astro`);

  it('leads with the fleet loop, which plays muted and keeps its poster for reduced motion', () => {
    // PostMedia starts on the poster and plays through syncHeroVideos, which never plays for reduced motion.
    const fleet = page.match(/<LitWindow\b[^>]*>\s*<PostMedia\s+video="([^"]+)"\s+image="([^"]+)"/);
    expect(fleet?.slice(1)).toEqual(['/videos/pironman-fleet.mp4', '/images/blog/pironman-fleet.jpg']);
    const media = [...page.matchAll(/<(?:PostMedia|video|img)\b/g)].map((match) => match[0]);
    expect(media).toEqual(['<PostMedia', '<video', '<img', '<img']);
    const postMedia = repoFile('src/components/blog/PostMedia.astro');
    expect(postMedia).toContain('poster={image}');
    expect(postMedia).toContain('syncHeroVideos(videos, reduceMotion.matches)');
  });

  it('plays the build timelapse only when asked, from its poster', () => {
    const timelapse = page.match(/<video\b[^>]*>/)![0];
    expect(timelapse).toContain('src="/videos/pironman-build-timelapse.mp4"');
    expect(timelapse).toContain('poster="/images/blog/pironman-build.jpg"');
    expect(timelapse).toMatch(/\bcontrols\b/);
    expect(timelapse).not.toMatch(/\bautoplay\b/);
  });

  it('shows its figures as bays and rooms', () => {
    expect(page).toMatch(/<ul class="bays bays-plain[^"]*">\s+\{headline\.map/);
    expect(page).toMatch(/<dl class="rooms rooms-3">\s+\{more\.map/);
  });
});

describe('olympia fitness case study', () => {
  const page = repoFile(`${folder}/olympia-fitness.astro`);

  it('shows its figures as bays, and the paper-to-app steps as three rooms', () => {
    expect(page).toMatch(/<ul class="bays bays-plain[^"]*">\s+\{headline\.map/);
    const steps = page.slice(page.indexOf('<ol class="rooms rooms-3">'), page.indexOf('</ol>'));
    expect(steps.match(/<li class="room">/g)).toHaveLength(3);
    expect(steps.match(/<div class="room-art[^"]*" aria-hidden="true">/g)).toHaveLength(3);
  });
});
