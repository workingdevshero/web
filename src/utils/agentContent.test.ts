import { describe, expect, it } from 'vitest';
import {
  absoluteUrl,
  postHtmlUrl,
  postMarkdownUrl,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderPostMarkdown,
  sortByPubDateDesc,
  type AgentPost,
} from './agentContent';
import { caseStudies } from '../data/case-studies';
import { services } from '../data/services';

const SITE = 'https://workingdevshero.com/';

function makePost(overrides: Partial<AgentPost> = {}): AgentPost {
  return {
    slug: 'docs-age-of-ai',
    title: 'The Best Way to Write Docs in the Age of AI',
    description: 'Rebuilding the docs site in one session.',
    pubDate: new Date('2026-07-11T19:00:00-04:00'),
    author: 'bobbyg603',
    categories: ['AI', 'Software'],
    tags: ['ai', 'docs'],
    body: 'We rewrote the entire docs site in one working session.',
    ...overrides,
  };
}

describe('absoluteUrl', () => {
  it('joins paths against the site origin', () => {
    expect(absoluteUrl(SITE, '/llms-full.txt')).toBe('https://workingdevshero.com/llms-full.txt');
  });

  it('handles a site URL without a trailing slash', () => {
    expect(absoluteUrl('https://workingdevshero.com', '/blog/foo.md')).toBe(
      'https://workingdevshero.com/blog/foo.md'
    );
  });
});

describe('post URLs', () => {
  it('builds the canonical HTML URL', () => {
    expect(postHtmlUrl(SITE, makePost())).toBe('https://workingdevshero.com/blog/docs-age-of-ai/');
  });

  it('builds the markdown twin URL', () => {
    expect(postMarkdownUrl(SITE, makePost())).toBe(
      'https://workingdevshero.com/blog/docs-age-of-ai.md'
    );
  });
});

describe('sortByPubDateDesc', () => {
  it('sorts newest first without mutating the input', () => {
    const older = makePost({ slug: 'older', pubDate: new Date('2025-01-01') });
    const newer = makePost({ slug: 'newer', pubDate: new Date('2026-01-01') });
    const input = [older, newer];

    expect(sortByPubDateDesc(input).map((p) => p.slug)).toEqual(['newer', 'older']);
    expect(input.map((p) => p.slug)).toEqual(['older', 'newer']);
  });
});

describe('renderPostMarkdown', () => {
  it('includes title, description, metadata, and body', () => {
    const md = renderPostMarkdown(SITE, makePost());

    expect(md).toContain('# The Best Way to Write Docs in the Age of AI');
    expect(md).toContain('> Rebuilding the docs site in one session.');
    expect(md).toContain('- Published: 2026-07-11');
    expect(md).toContain('- Author: bobbyg603');
    expect(md).toContain('- Categories: AI, Software');
    expect(md).toContain('- Tags: ai, docs');
    expect(md).toContain('- Canonical: https://workingdevshero.com/blog/docs-age-of-ai/');
    expect(md).toContain('We rewrote the entire docs site in one working session.');
  });

  it('includes the updated date only when present', () => {
    expect(renderPostMarkdown(SITE, makePost())).not.toContain('- Updated:');
    expect(
      renderPostMarkdown(SITE, makePost({ updatedDate: new Date('2026-07-15T12:00:00Z') }))
    ).toContain('- Updated: 2026-07-15');
  });

  it('keeps the local calendar day for late-evening offset timestamps', () => {
    // 2026-07-11 21:00 EDT is already 2026-07-12 01:00 UTC — must not print 2026-07-12.
    const md = renderPostMarkdown(
      SITE,
      makePost({ pubDate: new Date('2026-07-11T21:00:00-04:00') })
    );
    expect(md).toContain('- Published: 2026-07-11');
    expect(md).not.toContain('- Published: 2026-07-12');
  });

  it('omits empty categories and tags lines', () => {
    const md = renderPostMarkdown(SITE, makePost({ categories: [], tags: [] }));
    expect(md).not.toContain('- Categories:');
    expect(md).not.toContain('- Tags:');
  });
});

describe('renderLlmsTxt', () => {
  it('lists every post as a markdown link with its description, newest first', () => {
    const older = makePost({
      slug: 'older',
      title: 'Older Post',
      description: 'The older one.',
      pubDate: new Date('2025-01-01'),
    });
    const txt = renderLlmsTxt(SITE, [older, makePost()]);

    expect(txt).toContain("# Working Dev's Hero");
    expect(txt.indexOf('docs-age-of-ai.md')).toBeLessThan(txt.indexOf('older.md'));
    expect(txt).toContain(
      '- [Older Post](https://workingdevshero.com/blog/older.md): The older one.'
    );
    expect(txt).toContain('https://workingdevshero.com/llms-full.txt');
  });

  it('points agents at the public source so they can copy what a post describes', () => {
    expect(renderLlmsTxt(SITE, [makePost()])).toContain('https://github.com/workingdevshero/web');
  });

  it('says what we build and how to reach us before anything else', () => {
    const txt = renderLlmsTxt(SITE, [makePost()]);

    expect(txt).toContain(
      '> We build AI-powered software that ships: custom apps, AI agents that take on your busywork, and software factories for dev teams.'
    );
    expect(txt).toContain(
      'To start a project, send us a message at https://workingdevshero.com/contact/ or email hello@workingdevshero.com. We typically respond within 24-48 hours.'
    );
    expect(txt.indexOf('To start a project')).toBeLessThan(txt.indexOf('## Services'));
  });

  it('lists the four services, each with its page and one line on what it is', () => {
    const txt = renderLlmsTxt(SITE, [makePost()]);
    const section = txt.slice(txt.indexOf('## Services'), txt.indexOf('## Case Studies'));

    expect(section.match(/^- \[/gm)).toHaveLength(4);
    for (const service of services) {
      expect(section).toContain(`- [${service.name}](https://workingdevshero.com${service.path}): ${service.summary}`);
    }
    expect(section).toContain(
      '- [Software Factory](https://workingdevshero.com/services/factory/): AI agents that turn your GitHub issues into reviewed, verified pull requests, on your own hardware.'
    );
  });

  it('lists every case study with its page', () => {
    const txt = renderLlmsTxt(SITE, [makePost()]);
    const section = txt.slice(txt.indexOf('## Case Studies'), txt.indexOf('## Blog'));

    expect(section.match(/^- \[/gm)).toHaveLength(caseStudies.length);
    expect(section).toContain('- [Olympia Fitness](https://workingdevshero.com/portfolio/olympia-fitness/): A performance tracking application');
  });

  it('puts services and case studies ahead of the blog, and keeps the rest optional', () => {
    const txt = renderLlmsTxt(SITE, [makePost()]);
    const headings = [...txt.matchAll(/^## (.+)$/gm)].map((m) => m[1]);

    expect(headings).toEqual(['Services', 'Case Studies', 'Blog', 'Optional']);
    expect(txt).toContain(
      '- [All Services](https://workingdevshero.com/services/): AI automations, full-stack development, software factories, and consulting'
    );
  });
});

describe('renderLlmsFullTxt', () => {
  it('concatenates full article markdown separated by horizontal rules', () => {
    const other = makePost({
      slug: 'other',
      title: 'Other Post',
      body: 'Other body text.',
      pubDate: new Date('2025-01-01'),
    });
    const txt = renderLlmsFullTxt(SITE, [makePost(), other]);

    expect(txt).toContain('# The Best Way to Write Docs in the Age of AI');
    expect(txt).toContain('# Other Post');
    expect(txt).toContain('Other body text.');
    expect(txt).toContain('\n\n---\n\n');
  });

  it('opens with what we sell, what we have built and how to reach us, then the articles', () => {
    const txt = renderLlmsFullTxt(SITE, [makePost()]);

    expect(txt.startsWith("# Working Dev's Hero: Services, Case Studies and Full Blog Content\n")).toBe(true);
    expect(txt).toContain('send us a message at https://workingdevshero.com/contact/');
    for (const service of services) expect(txt).toContain(`](https://workingdevshero.com${service.path}): ${service.summary}`);
    for (const study of caseStudies) expect(txt).toContain(`- [${study.name}](https://workingdevshero.com${study.path})`);

    const order = ['## Services', '## Case Studies', '# The Best Way to Write Docs in the Age of AI'].map((mark) => txt.indexOf(mark));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(order[0]).toBeGreaterThan(0);
  });
});
