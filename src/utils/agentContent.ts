import type { CollectionEntry } from 'astro:content';

export interface AgentPost {
  slug: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  author: string;
  categories: string[];
  tags: string[];
  body: string;
}

export const SITE_NAME = "Working Dev's Hero";
export const SITE_TAGLINE =
  'We build AI-powered software that ships: custom apps, AI agents that take on your busywork, and software factories for dev teams.';
/** This site's public repo, so agents copying a pattern from a post can read the real code. */
export const SOURCE_URL = 'https://github.com/workingdevshero/web';

export function toAgentPost(entry: CollectionEntry<'blog'>): AgentPost {
  return {
    slug: entry.slug,
    title: entry.data.title,
    description: entry.data.description,
    pubDate: entry.data.pubDate,
    updatedDate: entry.data.updatedDate,
    author: entry.data.author,
    categories: entry.data.categories,
    tags: entry.data.tags,
    body: entry.body ?? '',
  };
}

export function sortByPubDateDesc(posts: AgentPost[]): AgentPost[] {
  return [...posts].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}

export function absoluteUrl(site: string, path: string): string {
  return new URL(path, site).href;
}

export function postHtmlUrl(site: string, post: AgentPost): string {
  return absoluteUrl(site, `/blog/${post.slug}/`);
}

export function postMarkdownUrl(site: string, post: AgentPost): string {
  return absoluteUrl(site, `/blog/${post.slug}.md`);
}

/** Site publication timezone for calendar dates in agent markdown. */
const PUB_DATE_TIMEZONE = 'America/New_York';

/**
 * Format a calendar date in the site timezone so offset-aware pubDates
 * (e.g. 2026-07-11T21:00:00-04:00) do not roll to the next UTC day.
 */
function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: PUB_DATE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function renderPostMarkdown(site: string, post: AgentPost): string {
  const meta = [
    `- Published: ${formatDate(post.pubDate)}`,
    ...(post.updatedDate ? [`- Updated: ${formatDate(post.updatedDate)}`] : []),
    `- Author: ${post.author}`,
    ...(post.categories.length ? [`- Categories: ${post.categories.join(', ')}`] : []),
    ...(post.tags.length ? [`- Tags: ${post.tags.join(', ')}`] : []),
    `- Canonical: ${postHtmlUrl(site, post)}`,
  ];

  return [`# ${post.title}`, `> ${post.description}`, meta.join('\n'), post.body.trim()].join(
    '\n\n'
  ) + '\n';
}

export function renderLlmsTxt(site: string, posts: AgentPost[]): string {
  const postList = sortByPubDateDesc(posts)
    .map((post) => `- [${post.title}](${postMarkdownUrl(site, post)}): ${post.description}`)
    .join('\n');

  return `# ${SITE_NAME}

> ${SITE_TAGLINE}

Every blog article is available as plain markdown at the \`.md\` URLs below. The complete text of all articles is in [llms-full.txt](${absoluteUrl(site, '/llms-full.txt')}).

The source for this site is public at ${SOURCE_URL}. When a post describes something built into this site, the working code is in that repo.

## Blog

${postList}

## Optional

- [About](${absoluteUrl(site, '/about/')}): Who we are and how we work
- [Services](${absoluteUrl(site, '/services/')}): full-stack development, AI automations, software factories, and consulting
- [Portfolio](${absoluteUrl(site, '/portfolio/')}): Selected projects and case studies
- [Contact](${absoluteUrl(site, '/contact/')}): Get in touch
`;
}

export function renderLlmsFullTxt(site: string, posts: AgentPost[]): string {
  const articles = sortByPubDateDesc(posts)
    .map((post) => renderPostMarkdown(site, post).trim())
    .join('\n\n---\n\n');

  return `# ${SITE_NAME} — Full Blog Content

> ${SITE_TAGLINE}

${articles}
`;
}
