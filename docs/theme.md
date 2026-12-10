# Midnight Rooftop

The site's theme. The page stays in the home hero's night from top to bottom: plum grounds that get darker toward the footer, cream and lilac type, gold as the only accent, hairline rules, a skyline where the ground changes, and pictures framed as lit windows.

Tokens are in `tailwind.config.mjs`. Shared classes are in `src/styles/global.css`. `src/data/theme.test.ts` fails if a page, layout or themed component uses a color outside the theme, an emoji, gradient text or a blurred blob.

## Adding a Page

1. Start the page with `<PageHero>` and end it with `<SceneBand>`. Between them, every part of the page is a `<section class="section">` directly under `<main>`, with a `<div class="wrap">` inside. Click tracking reads `main > section`, so do not wrap sections in a `div` and do not use `<section>` for anything else.
2. Color everything with the tokens below. Tailwind's own palette (`gray`, `white`, `slate` and the rest) is not part of the theme, and the site's old colors (`primary`, `secondary`, `accent`, `dark`, `hero`, `brand`) no longer exist.
3. If you add a folder of components outside the ones listed in `THEMED_COMPONENTS` in `src/data/theme.test.ts`, add the folder to that list.

## Tokens

| Use | Class | Value |
| --- | --- | --- |
| Page ground | `bg-night` | `#180b26` |
| Raised ground: closing band, cards, the open menu | `bg-night-1` | `#22102f` |
| Inside a frame, behind a picture | `bg-night-2` | `#28153c` |
| The hero video's sky. Page tops only | `bg-night-sky` | `#2d1941` |
| Footer | `bg-night-street` | `#100617` |
| Headings, body text on the ground, button labels | `text-cream` | `#f6ecd4` |
| Ledes and long-form body text | `text-soft` | `#ddd0ee` |
| Supporting text: card descriptions, footer | `text-muted` | `#b5a6cd` |
| Mono labels: dates, tags, breadcrumbs | `text-lilac` | `#c4b5fd` |
| The accent: the main button, section labels, one highlighted phrase, hover, focus | `text-gold` `bg-gold` | `#f6bd4b` |
| Gold on hover | `bg-gold-bright` | `#ffd27a` |
| Text on a gold fill | `text-gold-ink` | `#1c0c28` |
| Rules and frame edges | `border-line` | cream-lilac at 13% |
| Edges of controls: outline buttons, inputs | `border-line-strong` | cream-lilac at 30% |
| Form errors, nothing else | `text-alert` | `#ff9d8f` |

Each color is also a CSS variable for hand-written styles: `var(--night-1)`, `var(--gold)`, `var(--line)` and so on.

- Fonts: `font-heading` is Bricolage Grotesque ExtraBold, for headings only. `font-sans` is Instrument Sans, for everything else. `font-mono` is JetBrains Mono, for labels and code.
- Radius: `rounded-control` (10px) for buttons, inputs and small pictures; `rounded-xl` (12px) for a lit screenshot; `rounded-panel` (20px) for grouped frames and cards; 24px for `.panel`.
- Shadow: `shadow-window` is the glow around a lit screenshot, and `shadow-glow` the hover glow of the gold button. Nothing else casts a shadow.
- Focus: every focusable element gets a 2px gold outline from `global.css`. Do not remove it or add `focus:ring-*`.
- Motion: hover color changes and a 4px arrow nudge. `global.css` switches them off for `prefers-reduced-motion`. A video must play through `syncHeroVideos` (`src/lib/hero-video.ts`), which keeps the poster for reduced motion.

## Type

| Class | For |
| --- | --- |
| `title-hero` | The home page headline |
| `title-page` | A page's `h1` (`PageHero` sets it) |
| `title-section` | A section's `h2` (`SectionHeading` sets it) |
| `title-feature` | A long `h2` inside a `.panel` |
| `title-card` | A card's title in `.rooms` |
| `title-item` | A column's title in `.bays` |
| `lede` | The paragraph under a page title |
| `subhead` | The paragraph under a section title |
| `section-label` | The small gold label over a title (`SectionLabel`) |
| `meta` | Dates, categories, breadcrumbs |
| `tags` | A `ul` of small bordered tags |

Headings are left-aligned, in Title Case, and never gold except one phrase in the home headline.

## Components

`src/components/ui`:

- **`Button`**: `variant="primary"` is the gold button, one per view, for the action the page exists for. `secondary` is the outline button, for every other action. `ghost` has no edge until hovered. The same styles as classes: `btn btn-gold`, `btn btn-outline`, `btn btn-quiet`, with `btn-sm` or `btn-lg`.
- **`SectionHeading`**: `title`, with optional `label` and `subtitle`. Use it at the top of every section.
- **`SectionLabel`**: the small label alone, for a heading you write by hand. It names the section in a word or two.
- **`LitWindow`**: the frame for every picture; see Images.
- **`ScreenPanel`**: a raised panel for one product or feature, with its copy on the left and one lit screenshot running off the right edge. Put the label, heading, text and actions in its slot. For a video, leave `src` out, put a `<PostMedia slot="media">` in the panel and pass the frame's `ratio`; the frame is then dim and stops at the panel's edge, so the middle of the video is the middle of what shows. The home page's Automate It section is one, playing the wall of posts cut by `scripts/build-spotlight-wall.mjs`.
- **`Skyline`**: the row of buildings that marks a change of ground. It is pinned to the bottom of the section above the change, which must be `relative` and keep about 9rem of bottom padding; `fill` is the ground below. The row is drawn as wide as a 4K screen and is never stretched: a narrower screen shows the middle of it, so `height` (120 by default) is its height in pixels on every screen. `PageHero` and the footer already have one, so a page rarely needs another. Give each one on a page a different `seed`.
- **`Arrow`**: the arrow after a link's text. It nudges when its link, or an ancestor with class `group`, is hovered. Use it where the old pages typed `→`.
- **`Card`**: a boxed card, for one item that stands alone, such as a person or a form. For several parallel items use `.bays` or `.rooms`.
- **`SocialIcons`**: social links as icons, or as names with `text`.
- **`Lightbox`**: add class `lightbox-img` to an image to make it open full-screen.
- **`DiscordMark`**: the Discord logo, in the text color.

`src/components/layout`:

- **`PageHero`**: the top of an interior page: `crumbs`, `title`, `lede`, and buttons in the `actions` slot. Pass `scene` and the picture dissolves into the sky on the right; `scenePosition` picks the part to keep. Or fill the `media` slot with a `<LitWindow tone="lit">` for a screenshot. `sceneVideo` plays a loop of the scene in the still's place, on wide screens only and never for reduced motion; the loops are listed in `src/data/scene-loops.ts` and built by `scripts/build-hero-loops.mjs`. Add `sceneClear` when the scene's subject sits at the bottom of the frame: on wide screens the picture stops 5rem above the ground, so the skyline covers only the picture's floor, and from 1320 pixels wide the whole picture shows at the section's height, inside a 1440-wide stage in the middle of the screen so wider screens keep the same layout.
- **`SceneBand`**: the last section of a page: a scene dissolving into the night, with a heading and buttons in the slot. It runs under the footer's skyline. Add `class="scene-band-lift"` when the scene's subject sits at the foot of the picture (the home page's coffee mug): on a wide screen the band grows 100px, so the subject rises above most of the buildings, and the picture stops 26px above its bottom and fades out there, so its edge stays hidden behind them. Pair it with `scenePosition="center bottom"` so a very wide screen crops the top of the picture, not the subject.
- **`Header`**, **`Navigation`**, **`Footer`**: `BaseLayout` adds them. The header is transparent and 5rem tall (`--header-h`); it scrolls away with the page. A first section that is not a `PageHero` needs `class="under-header"` and its own top padding if its ground should show behind the header.

Patterns, as classes:

- **`.bays`** (`ul` > `li` > `.bay`): three or four parallel items in columns divided by hairlines. Add `bays-3` for three and `bays-plain` for text only. Use it where an old page had a row of cards.
- **`.rooms`** (`.rooms` > `.room`): cards behind one frame, divided by hairlines. Two columns; add `rooms-3` for three. A room stacks whatever you put in it and keeps its last child, the `.more` line or a button, at the bottom. For a picture, put a `<div class="room-art">` first in the room, holding a `LitWindow`. `room-art-phone` suits a phone screenshot; `room-art-scene` lets a scene fill the window. For an app that also runs in a browser, add `room-art-duo` and put the desktop screenshot after the `LitWindow` as `<Image class="room-art-behind">`: it shows dimmed behind the phone, which stands to the right.
- **`.panel`**: one raised panel with a plum gradient, for a feature that needs a box of its own. With a screenshot, use `ScreenPanel`.
- **`.window-list`**: a list of short lines divided by hairlines, each marked with a gold window. Add `window-list-2` or `window-list-3` for columns, `window-list-plain` inside a card.
- **`.text-link`**: a link that stands alone. **`.more`**: the gold "read more" line at the foot of a linked card.
- **`.field`**, **`.field-label`**: inputs, selects and textareas.
- **`.actions`**: a row of buttons and links.

## Images

Scenes come from `src/data/scenes.ts`, which imports each one once from `src/assets/images/scenes/` with its alt text. To add one, copy the 2560x1440 master from `~/Desktop/heroic-lofi/scenes/dressed-2x/` into that folder and list it there. Never import a scene anywhere else. `01-midnight` is the home hero and `17-docs-rain` was rejected; use neither.

App screenshots shown outside their case study come from `src/data/screens.ts` in the same way. The scene each service is shown with, on the home page, on `/services` and at the top of its own page, is in `src/data/service-art.ts`.

- A scene at the top or bottom of a page dissolves into the ground: `PageHero scene={scenes.x}` or `SceneBand scene={scenes.x}`.
- Any other picture goes in a `LitWindow`. A scene or other dark art: `<LitWindow src={scenes.x.src} alt={scenes.x.alt} ratio="16 / 10" sizes="…" />`. Its edge lights up when its link is hovered.
- Give every `LitWindow` a `sizes` that says how wide it is drawn, so phones download a small file.

### A Light Screenshot on the Dark Ground

A white app screenshot is the brightest thing on the page, so it is framed as a lit window: `<LitWindow tone="lit">` gives it a gold hairline edge, a 12px radius and a soft gold glow.

- Import the file from `src/assets/images/` so it ships as responsive WebP, or pass a path under `public/` with `width` and `height`.
- Never place a screenshot without the frame, edge to edge, or on a white or gradient card.
- At most one large lit screenshot in a view: a `ScreenPanel`, or the `media` slot of a `PageHero`. In a grid, put each in a `.room-art`, which shows the top of the screenshot rising from the bottom of a glowing window.
- Add `small` for a thumbnail-sized glow. A full desktop screenshot is unreadable at that size, so use a scene there, or a screenshot of one part of the screen.
- Write alt text that says what the screen shows.

## Long-Form Text

Blog posts, legal pages and case-study prose:

```astro
<section class="section">
  <div class="wrap-prose prose prose-rooftop">
    …
  </div>
</section>
```

`prose-rooftop` sets the body in `soft` at 17px with a 1.75 line height and a 44rem measure, headings in cream Bricolage, links cream with a hairline underline that turns gold, code in pale gold, code blocks on `night-street`, and a gold edge on images. Keep long-form text in that one column. Do not center it, and do not put it in a card.

## Blog

`src/components/blog`, for the blog's pages and `src/layouts/BlogPost.astro`:

- **`PostCard`**: a post in a list: cover, categories, title, description, date and author, all one link. A list is a plain grid of them: `grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3`.
- **`PostMedia`**: a post's cover: its image, or its looping `heroVideo`, which plays through `syncHeroVideos`. It renders the bare `<img>` or `<video>`, so put it in a `LitWindow` with `ratio="16 / 9"`: `tone="lit"` at the top of the post, and class `post-cover` in a list.
- **`PostFilter`**: the row of category or tag links over a list. It sticks to the top of the window while the list scrolls, so put it first in the list's section.
- **`BlogSignup`**: the `SceneBand` that ends every blog page, with the newsletter in it.

`src/components/links`, for the links page: **`BioLink`** is one of its links, and the first is the page's gold button. **`BlogCard`** is a recent post.

Covers come in every shape and brightness. `post-cover` lays a plum veil over one until its card is hovered or focused, so a white cover does not glare in a grid of night scenes.

A post's title is a sentence, so `BlogPost.astro` sets it smaller than `title-page`. The post's body is an `<article class="wrap-prose prose prose-rooftop">`. What a post holds besides text (a `<video>` or an embed written in MDX, a table on a phone) is styled under `/* blog */` at the end of `global.css`.

### Code

Shiki colors a post's code blocks at build time, with the theme in `src/plugins/code-theme.mjs`. Every color has at least 7:1 contrast on the block's ground.

Code wraps, which suits the prompts and one-line commands most posts hold. A block set in columns (a text table, comments lined up after commands, a box drawn with rules) gets the class `code-columns` from the `keepColumns` transformer in the same file, and scrolls sideways instead.

| Use | Color | Value |
| --- | --- | --- |
| Ground | `night-street` | `#100617` |
| Plain code, punctuation, variables | `soft` | `#ddd0ee` |
| Comments | `muted` | `#b5a6cd` |
| Keywords, operators, tag names | `lilac` | `#c4b5fd` |
| Strings | `gold` | `#f6bd4b` |
| Numbers, constants, command-line flags | `gold-bright` | `#ffd27a` |
| Functions and commands | `cream` | `#f6ecd4` |
| Types, attributes, property names | plum, for code only | `#e4a3dc` |
| Invalid code, removed lines | `alert` | `#ff9d8f` |

## Do and Don't

- Do keep every ground plum. Never navy, cyan, slate, gray or white.
- Do spend gold only where a window would be lit: one main button, section labels, list marks, hover and focus.
- Do divide with hairlines (`border-line`) and space. Don't box every item in a card.
- Do use `Arrow` and the gold window marks. Don't use emoji as icons.
- Don't use purple-to-pink gradients, gradient text, or blurred blobs. The only gradients are plum on plum: `.panel`, the page top, and the masks that dissolve a scene.
- Don't change words or link targets while restyling.
- Don't put a display class (`flex`, `grid`) on an element that is shown and hidden with the `hidden` attribute, such as the contact form's `data-contact-*` elements.
