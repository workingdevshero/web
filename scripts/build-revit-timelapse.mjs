#!/usr/bin/env node
/**
 * Builds the timelapse at the top of the MCP Servers for Revit case study.
 *
 *   node scripts/build-revit-timelapse.mjs <path to the screen recording>
 *
 * Writes public/videos/revit-data-center.mp4 (silent, cropped to Revit's
 * drawing area and sped up; see scripts/revit-timelapse.mjs), its last frame
 * as the poster under public/images/portfolio/mcp-servers-for-revit/, and a
 * copy of that frame for the portfolio card (src/data/screens.ts).
 *
 * The poster is the finished model, the frame worth showing before the video
 * plays and to anyone who has motion turned off.
 *
 * Requires ffmpeg on PATH.
 */
import { execFile } from 'node:child_process';
import { copyFile, mkdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { timelapseFilter } from './revit-timelapse.mjs';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

const [recording] = process.argv.slice(2);
if (!recording) {
  console.error('Usage: node scripts/build-revit-timelapse.mjs <path to the screen recording>');
  process.exit(1);
}

const video = join(ROOT, 'public/videos/revit-data-center.mp4');
const poster = join(ROOT, 'public/images/portfolio/mcp-servers-for-revit/data-center.webp');
const card = join(ROOT, 'src/assets/images/screens/revit-data-center.webp');
const frame = join(ROOT, 'node_modules/.cache/revit-data-center-last.png');

await ffmpeg(
  '-i', recording,
  '-filter_complex', timelapseFilter(),
  '-map', '[v]', '-an',
  '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-preset', 'slow', '-crf', '27',
  '-movflags', '+faststart',
  video,
);

await mkdir(dirname(poster), { recursive: true });
await mkdir(dirname(frame), { recursive: true });
await ffmpeg('-sseof', '-0.2', '-i', video, '-frames:v', '1', frame);
await sharp(frame).webp({ quality: 88 }).toFile(poster);
await copyFile(poster, card);

const { size } = await stat(video);
console.log(`revit-data-center.mp4  ${(size / 1024 / 1024).toFixed(2)} MB`);
