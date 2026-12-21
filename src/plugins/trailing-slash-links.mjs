import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Add the trailing slash to every `<a href>` that points at a page of this site.
 *
 * Pages are served at /about/, which is also their canonical URL, and Cloudflare
 * answers /about with a 307. Linking straight to the canonical URL saves visitors
 * and crawlers that hop.
 *
 * @param {string} html
 * @param {(path: string) => boolean} isPage whether a slashless path is a built page
 */
export function addTrailingSlashes(html, isPage) {
  return html.replace(/(<a\b[^>]*?\shref=")(\/(?!\/)[^"?#]*[^"?#/])(?=["?#])/g, (match, before, path) =>
    isPage(path) ? `${before}${path}/` : match,
  );
}

/** Astro integration that runs addTrailingSlashes over the built HTML. */
export default function trailingSlashLinks() {
  return {
    name: 'trailing-slash-links',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const isPage = (path) => existsSync(join(root, path, 'index.html'));
        for (const file of await readdir(root, { recursive: true })) {
          if (!file.endsWith('.html')) continue;
          const html = await readFile(join(root, file), 'utf8');
          const fixed = addTrailingSlashes(html, isPage);
          if (fixed !== html) await writeFile(join(root, file), fixed);
        }
      },
    },
  };
}
