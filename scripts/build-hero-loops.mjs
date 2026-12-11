#!/usr/bin/env node
/**
 * Builds the page-top loops listed in scripts/hero-loops.mjs.
 *
 *   node scripts/build-hero-loops.mjs          every loop
 *   node scripts/build-hero-loops.mjs street   only loops whose video path contains the word
 *
 * Each loop goes to public/videos and its first frame to public/images/scenes,
 * so the still a wide screen shows first is exactly the frame the loop starts
 * on. The loops are silent and must stay under 1 MB
 * (src/data/scene-loops.test.ts checks).
 *
 * Requires ffmpeg on PATH.
 */
import { execFile } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { HERO_LOOPS, heroLoopArgs } from './hero-loops.mjs';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

const only = process.argv[2];
const loops = HERO_LOOPS.filter((loop) => !only || loop.video.includes(only));
if (loops.length === 0) throw new Error(`no loop matches "${only}"`);

for (const { source, video, image } of loops) {
  const input = join(ROOT, source);
  await mkdir(dirname(join(ROOT, video)), { recursive: true });
  await mkdir(dirname(join(ROOT, image)), { recursive: true });
  await ffmpeg('-i', input, ...heroLoopArgs(), join(ROOT, video));
  await ffmpeg('-i', input, '-frames:v', '1', '-q:v', '2', join(ROOT, image));

  for (const out of [video, image]) {
    const { size } = await stat(join(ROOT, out));
    console.log(`${out}: ${(size / 1024).toFixed(0)} KB`);
  }
}
