import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { codePalette, inColumns, keepColumns, midnightRooftop } from './code-theme.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path: string) => readFileSync(root + path, 'utf8');

/** WCAG relative luminance of a #rrggbb color. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const { ground, ...inks } = codePalette;

describe('the code theme', () => {
  it('is the theme Shiki highlights posts with', () => {
    const config = read('astro.config.mjs');
    expect(config).toContain("import codeTheme, { keepColumns } from './src/plugins/code-theme.mjs';");
    expect(config).toMatch(/shikiConfig: \{[^}]*theme: codeTheme,/);
    expect(config).not.toContain('dracula');
  });

  it('puts code on the ground prose-rooftop gives a code block, in the long-form text color', () => {
    const tailwind = read('tailwind.config.mjs');
    expect(tailwind).toContain("'--tw-prose-pre-bg': theme('colors.night.street')");
    expect(tailwind).toContain(`street: '${ground}'`);
    expect(midnightRooftop.type).toBe('dark');
    expect(midnightRooftop.colors?.['editor.background']).toBe(ground);
    expect(midnightRooftop.colors?.['editor.foreground']).toBe(codePalette.text);
  });

  it.each(Object.entries(inks))('%s (%s) has at least 7:1 contrast on the ground', (_name, color) => {
    expect(contrast(color, ground)).toBeGreaterThanOrEqual(7);
  });

  it('takes every color but plum from the theme tokens', () => {
    const tailwind = read('tailwind.config.mjs');
    const tokens = tailwind.slice(tailwind.indexOf('// ---- Midnight Rooftop'), tailwind.indexOf('// ---- Legacy'));
    for (const [name, color] of Object.entries(codePalette)) {
      if (name !== 'plum') expect(tokens, name).toContain(`'${color}'`);
    }
  });

  it('colors tokens only from the palette', () => {
    const colors = (midnightRooftop.tokenColors ?? []).flatMap((rule) => ('foreground' in rule.settings ? [rule.settings.foreground] : []));
    expect(colors.length).toBeGreaterThan(5);
    for (const color of colors) expect(Object.values(inks)).toContain(color);
  });

  it('lists the palette in docs/theme.md', () => {
    const guide = read('docs/theme.md');
    for (const color of Object.values(codePalette)) expect(guide).toContain(`\`${color}\``);
  });
});

describe('code set in columns', () => {
  it('is a text table, lined-up comments or a ruled box', () => {
    expect(inColumns('7-day OHLC data      →   CoinGecko      free\nDelivery             →   Discord        free')).toBe(true);
    expect(inColumns('openclaw cron list          # find the job ID\nopenclaw cron run <JOB_ID>   # trigger immediately')).toBe(true);
    expect(inColumns('━━━━━━━━━━━━\n  WALLET GENERATED\n━━━━━━━━━━━━')).toBe(true);
  });

  it('is not a prompt, a command or indented code', () => {
    expect(inColumns('Instrumental lo-fi hip hop, 78 BPM, A minor, about 2 minutes 32 seconds.\nA clean electric jazz guitar.')).toBe(false);
    expect(inColumns('npm install -g openclaw@latest')).toBe(false);
    expect(inColumns('"assets": {\n    "directory": "./dist",\n    "binding": "ASSETS"\n}')).toBe(false);
    // One line with a gap is a slip, not a table
    expect(inColumns('const a    = 1;\nconst b = 2;')).toBe(false);
  });

  it('scrolls sideways instead of wrapping', () => {
    const marked: string[] = [];
    const mark = (source: string) =>
      keepColumns.pre.call({ source, addClassToHast: (_node: unknown, name: string) => marked.push(name) }, {});
    mark('npm install viem');
    expect(marked).toEqual([]);
    mark('a     b\nc     d');
    expect(marked).toEqual(['code-columns']);

    expect(read('astro.config.mjs')).toMatch(/wrap: true,[\s\S]*transformers: \[keepColumns\]/);
    // The wrap is an inline style, so the rule needs !important to win
    expect(read('src/styles/global.css')).toMatch(/\.prose-rooftop pre\.code-columns \{\s+white-space: pre !important;/);
  });
});
