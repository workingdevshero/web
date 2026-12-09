import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const post = 'src/layouts/BlogPost.astro';
const lists = ['src/pages/blog/index.astro', 'src/pages/blog/category/[category].astro', 'src/pages/blog/tag/[tag].astro'];
const links = 'src/pages/links.astro';

/** The page's markup, without its frontmatter script. */
const template = (path: string) => read(path).split(/^---$/m)[2];

describe('drafts', () => {
  // How many times each file reads the blog. One unfiltered read publishes an unfinished post.
  const reads = {
    'src/pages/blog/index.astro': 1,
    'src/pages/blog/[...slug].astro': 1,
    'src/pages/blog/category/[category].astro': 2,
    'src/pages/blog/tag/[tag].astro': 2,
    'src/pages/links.astro': 1,
  };

  it.each(Object.entries(reads))('%s filters drafts out of every read of the blog', (path, count) => {
    const source = read(path);
    expect(source.match(/getCollection\('blog'/g)).toHaveLength(count);
    expect(source.match(/getCollection\('blog', \(\{ data \}\) => !data\.draft\)/g)).toHaveLength(count);
  });
});

describe('blog pages on Midnight Rooftop', () => {
  it.each([post, ...lists, links])('%s is off the old light ground', (path) => {
    const source = read(path);
    expect(source).not.toContain('legacy-light');
    expect(source).not.toMatch(/bodyClass=/);
  });

  it.each([post, ...lists])('%s starts with PageHero and ends with the newsletter band, each directly under main', (path) => {
    // Two spaces of indent: a child of BaseLayout's slot, which is <main>. Click tracking reads main > section.
    const sections = [...template(path).matchAll(/^ {2}<(PageHero|section|BlogSignup)\b/gm)].map((match) => match[1]);
    expect(sections).toEqual(['PageHero', 'section', 'BlogSignup']);
    // Nothing else opens at that level to wrap them, and no section is nested deeper.
    expect(template(path).match(/<section\b/g)).toHaveLength(1);
    expect(template(path)).not.toMatch(/^ {2}<(?:div|article|main)\b/m);
  });

  it('ends the blog with a SceneBand, which is a section', () => {
    const signup = read('src/components/blog/BlogSignup.astro');
    expect(signup).toMatch(/^<SceneBand scene=\{scenes\.\w+\}/m);
    expect(signup).toContain('href="/newsletter"');
  });

  it('sets a post in the long-form column', () => {
    expect(read(post)).toContain('<article class="wrap-prose prose prose-rooftop post-body">');
  });

  it("frames a post's cover as a lit window, and a cover in a list as a veiled one", () => {
    expect(read(post)).toMatch(/<LitWindow slot="media" tone="lit" ratio="16 \/ 9">\s+<PostMedia image=\{heroImage\} video=\{heroVideo\} alt=\{title\} \/>/);
    for (const card of ['src/components/blog/PostCard.astro', 'src/components/links/BlogCard.astro']) {
      expect(read(card)).toMatch(/<LitWindow ratio="16 \/ 9" class(?::list)?=[^>]*post-cover/);
    }
    expect(read('src/styles/global.css')).toContain('.post-cover::before {');
  });

  it.each(lists)('%s lists posts with PostCard under a PostFilter', (path) => {
    const source = template(path);
    expect(source).toContain('<PostCard post={post} />');
    expect(source.indexOf('<PostFilter')).toBeGreaterThan(source.indexOf('<section'));
    expect(source.indexOf('<PostFilter')).toBeLessThan(source.indexOf('<PostCard'));
  });

  it('sticks the filter row to the top of the window, with no offset for the old fixed header', () => {
    const filter = read('src/components/blog/PostFilter.astro');
    expect(filter).toMatch(/\.post-filter \{\s+position: sticky;\s+top: 0;/);
    for (const path of [...lists, 'src/components/blog/PostFilter.astro']) {
      expect(read(path)).not.toMatch(/\btop-(?:16|20)\b/);
    }
  });

  it('marks the list you are on in the filter row', () => {
    expect(read('src/components/blog/PostFilter.astro')).toContain("aria-current={link.current ? 'page' : undefined}");
    expect(read(lists[0])).toContain("{ label: 'All', href: '/blog', current: true }");
    expect(read(lists[1])).toContain('current: getCategorySlug(cat) === category');
    expect(read(lists[2])).toContain('current: getTagSlug(t) === tag');
  });
});

describe('motion in the blog', () => {
  it('plays a cover loop only through syncHeroVideos, over its poster', () => {
    const media = read('src/components/blog/PostMedia.astro');
    // The poster is what reduced motion keeps; preload="none" means the loop costs nothing until played.
    expect(media).toContain('poster={image}');
    expect(media).toContain('preload="none"');
    expect(media).not.toMatch(/<video[^>]*\bautoplay\b/);
    expect(media).toContain('syncHeroVideos(videos, reduceMotion.matches)');
  });

  it('stops a loop written into a post with autoplay, for reduced motion', () => {
    const layout = read(post);
    expect(layout).toContain(".post-body video[autoplay]");
    expect(layout).toMatch(/if \(!reduceMotion\.matches\) return;[\s\S]*video\.pause\(\);\s+video\.controls = true;/);
  });
});

describe('the links page', () => {
  it('keeps its own chrome, and takes its scene from the scenes list', () => {
    const page = read(links);
    expect(page).toContain('chrome="none"');
    expect(page).toContain('src={scenes.sideQuest.src}');
    expect(page).toContain('alt={scenes.sideQuest.alt}');
  });

  it('keeps the highlights out of the first and last section, so their clicks still report as body', () => {
    const sections = template(links).split(/^ {2}<section\b/m).slice(1);
    expect(sections).toHaveLength(4);
    expect(sections.findIndex((section) => section.includes('<BioLink'))).toBe(1);
  });

  it('makes the first highlight the one gold button', () => {
    expect(read(links)).toContain('<BioLink link={link} featured={index === 0} />');
    expect(read('src/components/links/BioLink.astro')).toMatch(/\.bio-link-featured \{\s+background: var\(--gold\);/);
  });
});
