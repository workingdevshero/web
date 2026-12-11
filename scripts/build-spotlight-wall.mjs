#!/usr/bin/env node
/**
 * Builds the looping video in the home page's Automate It section.
 *
 *   node scripts/build-spotlight-wall.mjs <App Store header video> <its wall-only version>
 *
 * Writes public/videos/automate-it-wall.mp4 (silent, the phone in the middle
 * of the wall of posts; see scripts/spotlight-wall.mjs) and its first frame as
 * the poster under public/images/home/. The video is a loop, so its first
 * frame is also where it ends: the poster is what shows before the video
 * plays and to anyone who has motion turned off.
 *
 * Requires ffmpeg on PATH.
 */
import { execFile } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { spotlightWallFilter } from './spotlight-wall.mjs';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

const [header, wall] = process.argv.slice(2);
if (!header || !wall) {
  console.error('Usage: node scripts/build-spotlight-wall.mjs <App Store header video> <its wall-only version>');
  process.exit(1);
}

const video = join(ROOT, 'public/videos/automate-it-wall.mp4');
const poster = join(ROOT, 'public/images/home/automate-it-wall.webp');
const frame = join(ROOT, 'node_modules/.cache/automate-it-wall-first.png');

await ffmpeg(
  '-i', header,
  '-i', wall,
  '-filter_complex', spotlightWallFilter(),
  '-map', '[out]',
  '-an',
  '-c:v', 'libx264', '-profile:v', 'high',
  '-preset', 'slow', '-crf', '30',
  '-movflags', '+faststart',
  video,
);

await mkdir(dirname(poster), { recursive: true });
await mkdir(dirname(frame), { recursive: true });
await ffmpeg('-i', video, '-frames:v', '1', frame);
await sharp(frame).webp({ quality: 86 }).toFile(poster);

const { size } = await stat(video);
console.log(`automate-it-wall.mp4  ${(size / 1024 / 1024).toFixed(2)} MB`);
