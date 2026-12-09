/**
 * The syntax colors for code blocks in blog posts: Midnight Rooftop as a Shiki
 * theme. astro.config.mjs hands it to Shiki, which writes these colors into
 * each highlighted block at build time.
 *
 * Every color but `plum` is one of the theme's tokens (tailwind.config.mjs).
 * `plum` is the one color made for code: a light plum for names that need
 * telling apart from keywords. Every color has at least 7:1 contrast on the
 * block's ground; code-theme.test.ts keeps it that way.
 */
export const codePalette = {
  // night-street, the ground prose-rooftop gives a code block
  ground: '#100617',
  // soft: plain code, punctuation and variables
  text: '#ddd0ee',
  // muted: comments
  comment: '#b5a6cd',
  // lilac: keywords, operators and tag names
  keyword: '#c4b5fd',
  // gold: strings
  string: '#f6bd4b',
  // gold-bright: numbers, constants, escapes and command-line flags
  constant: '#ffd27a',
  // cream: functions and commands
  function: '#f6ecd4',
  // types, classes, attributes and property names
  plum: '#e4a3dc',
  // alert: invalid code and removed lines
  alert: '#ff9d8f',
};

const p = codePalette;

/** @type {import('shiki').ThemeRegistration} */
export const midnightRooftop = {
  name: 'midnight-rooftop',
  type: 'dark',
  colors: {
    'editor.background': p.ground,
    'editor.foreground': p.text,
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment', 'string.comment'],
      settings: { foreground: p.comment, fontStyle: 'italic' },
    },
    {
      scope: [
        'keyword',
        'storage',
        'storage.type',
        'storage.modifier',
        'keyword.control',
        'keyword.operator',
        'entity.name.tag',
        'punctuation.definition.tag',
        'punctuation.definition.keyword',
        'markup.heading',
        'punctuation.definition.heading',
      ],
      settings: { foreground: p.keyword },
    },
    {
      scope: [
        'string',
        'string.quoted',
        'string.template',
        // A string's quotes take its color
        'punctuation.definition.string',
        'markup.inline.raw',
        'markup.fenced_code',
        'markup.inserted',
        'punctuation.definition.inserted',
      ],
      settings: { foreground: p.string },
    },
    {
      scope: [
        'constant',
        'constant.numeric',
        'constant.language',
        'constant.character',
        'constant.character.escape',
        'constant.other.option',
        'punctuation.definition.constant',
        'variable.language',
        'string.regexp',
        'markup.changed',
      ],
      settings: { foreground: p.constant },
    },
    {
      scope: [
        'entity.name.function',
        'entity.name.command',
        'support.function',
        'meta.function-call.generic',
        'variable.function',
      ],
      settings: { foreground: p.function },
    },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.other.inherited-class',
        'entity.other.attribute-name',
        'support.type',
        'support.class',
        'support.type.property-name',
        'punctuation.support.type.property-name',
        'meta.object-literal.key',
        'entity.name.tag.yaml',
        'variable.other.property',
        'variable.parameter',
      ],
      settings: { foreground: p.plum },
    },
    {
      scope: [
        'variable',
        'variable.other',
        'variable.other.constant',
        'punctuation',
        'meta.brace',
        'meta.embedded',
        'punctuation.definition.template-expression',
        'punctuation.section.embedded',
      ],
      settings: { foreground: p.text },
    },
    {
      scope: ['invalid', 'invalid.illegal', 'markup.deleted', 'punctuation.definition.deleted'],
      settings: { foreground: p.alert },
    },
    { scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
    { scope: ['markup.italic', 'markup.quote'], settings: { fontStyle: 'italic' } },
    { scope: ['markup.underline.link', 'string.other.link'], settings: { foreground: p.string } },
  ],
};

/**
 * Whether a block of code is set in columns: a text table, comments lined up
 * after commands, or a box drawn with rules.
 */
export function inColumns(code) {
  if (/[─━│┃┌┐└┘├┤┬┴┼]/.test(code)) return true;
  // A run of spaces inside a line (not its indent), on two lines or more
  return code.split('\n').filter((line) => /\S {3,}\S/.test(line)).length >= 2;
}

/**
 * A Shiki transformer. Code blocks wrap (shikiConfig.wrap in astro.config.mjs),
 * which suits the prompts and one-line commands most posts hold. A block set in
 * columns loses them when it wraps, so it gets the class `code-columns`, which
 * global.css sets to scroll sideways instead.
 */
export const keepColumns = {
  name: 'keep-columns',
  pre(node) {
    if (inColumns(this.source)) this.addClassToHast(node, 'code-columns');
  },
};

export default midnightRooftop;
