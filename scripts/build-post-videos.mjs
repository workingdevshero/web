#!/usr/bin/env node
/**
 * Builds blog posts' preview loops (frontmatter heroVideo) from the Heroic Lofi scenes.
 *
 *   node scripts/build-post-videos.mjs              every post
 *   node scripts/build-post-videos.mjs site-refresh  only posts whose video path contains the word
 *
 * Each loop goes to public/videos and its first frame overwrites the post's
 * heroImage, so the still that link previews and cards show first is exactly
 * the frame the video starts on. The loops are silent and must stay under
 * 1 MB for link-preview fetchers (src/lib/social-preview.test.ts checks).
 *
 * A post with a `card` plays its loop inside a window in a designed card:
 * the card's HTML is screenshotted with a transparent background and laid
 * over the loop, which is fitted to `window`.
 *
 * Requires ffmpeg and ffprobe on PATH. A post with a card also needs Chrome;
 * the default path is macOS's, so set CHROME to the browser binary elsewhere.
 */
import { execFile, spawn } from 'node:child_process';
import { access, mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { cardFilter } from './post-video-filter.mjs';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TMP = join(ROOT, '.tmp');

const CHROME = process.env.CHROME
  || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const POSTS = [
  {
    source: 'brand/loops/secret-lair-terminal-loop.mp4',
    video: 'public/videos/heroic-lofi-lair-loop.mp4',
    image: 'public/images/blog/heroic-lofi-lair.jpg',
  },
  {
    source: 'brand/loops/rainy-bus-stop-deploy-loop.mp4',
    video: 'public/videos/rainy-bus-stop-deploy-loop.mp4',
    image: 'public/images/blog/art-direction-rainy-bus-stop-deploy.jpg',
  },
  {
    source: 'brand/loops/rubber-duck-on-the-ledge-loop.mp4',
    video: 'public/videos/midnight-rooftop-site-refresh-loop.mp4',
    image: 'public/images/blog/midnight-rooftop-site-refresh.jpg',
    card: 'scripts/post-cover-site-refresh.html',
    size: { width: 1280, height: 720 },
    // Where the loop plays in the card. focusX picks which part of a wider loop stays in view.
    window: { x: 656, y: 150, width: 548, height: 372, focusX: 0.62 },
  },
];

const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

// Plain H.264 High@4.0 in yuv420p, which iMessage, Slack and Discord all play inline.
const encode = (crf) => [
  '-an', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
  '-preset', 'slow', '-crf', String(crf),
  '-movflags', '+faststart',
];

function screenshot(url, out, { width, height }) {
  return new Promise((resolve, reject) => {
    const chrome = spawn(CHROME, [
      '--headless', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--default-background-color=00000000',
      '--virtual-time-budget=5000',
      `--window-size=${width},${height}`,
      `--screenshot=${out}`,
      url,
    ], { stdio: 'ignore' });
    chrome.on('error', reject);
    chrome.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`chrome exited ${code}`))));
  });
}

async function sourceSize(input) {
  const { stdout } = await run('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', input,
  ]);
  const [width, height] = stdout.trim().split(',').map(Number);
  return { width, height };
}

async function buildLoop({ source, video, image }) {
  const input = join(ROOT, source);
  await ffmpeg('-i', input, ...encode(26), join(ROOT, video));
  await ffmpeg('-i', input, '-frames:v', '1', '-q:v', '2', join(ROOT, image));
}

async function buildCard({ source, video, image, card, size, window }) {
  const input = join(ROOT, source);
  const overlay = join(TMP, 'post-card-overlay.png');
  await mkdir(TMP, { recursive: true });

  const page = pathToFileURL(join(ROOT, card));
  page.search = new URLSearchParams({ x: window.x, y: window.y, w: window.width, h: window.height }).toString();
  await screenshot(page.href, overlay, size);

  const filter = cardFilter({ source: await sourceSize(input), size, window });
  const inputs = ['-i', input, '-i', overlay, '-filter_complex', filter, '-map', '[v]'];
  await ffmpeg(...inputs, ...encode(24), join(ROOT, video));
  await ffmpeg(...inputs, '-frames:v', '1', '-q:v', '2', join(ROOT, image));
}

const only = process.argv[2];
const posts = POSTS.filter((post) => !only || post.video.includes(only));
if (posts.length === 0) throw new Error(`no post video matches "${only}"`);

// Check for Chrome before any output is overwritten, not when the card post is reached.
// A bare command name (CHROME=chromium) is left for spawn to find on PATH.
if (posts.some((post) => post.card) && CHROME.includes('/')) {
  await access(CHROME).catch(() => {
    throw new Error(`Chrome not found at "${CHROME}". Set CHROME to the browser binary.`);
  });
}

for (const post of posts) {
  await (post.card ? buildCard(post) : buildLoop(post));

  for (const out of [post.video, post.image]) {
    const { size } = await stat(join(ROOT, out));
    console.log(`${out}: ${(size / 1024).toFixed(0)} KB`);
  }
}
