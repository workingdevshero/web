/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // ---- Midnight Rooftop (docs/theme.md) ----
        // Grounds, from the hero video's sky down to street level.
        night: {
          DEFAULT: '#180b26',
          0: '#180b26',
          1: '#22102f',
          2: '#28153c',
          sky: '#2d1941',
          street: '#100617',
        },
        // Type
        cream: '#f6ecd4',
        soft: '#ddd0ee',
        muted: '#b5a6cd',
        lilac: '#c4b5fd',
        // The single accent: window light. `ink` is the text color on a gold fill.
        gold: {
          DEFAULT: '#f6bd4b',
          bright: '#ffd27a',
          ink: '#1c0c28',
        },
        // Hairline rules
        line: {
          DEFAULT: 'rgb(237 230 255 / 0.13)',
          strong: 'rgb(237 230 255 / 0.3)',
        },
        // Form errors only
        alert: '#ff9d8f',

        // ---- Legacy: used by pages not yet restyled. Remove with the last of them. ----
        // Primary brand colors from Hero mascot
        primary: {
          DEFAULT: '#4A1942',
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#7C3AED',
          600: '#4A1942',
          700: '#3D1536',
          800: '#2E1029',
          900: '#1E0A1B',
        },
        // Secondary purple accent
        secondary: {
          DEFAULT: '#7C3AED',
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
        // Accent amber/gold for CTAs
        accent: {
          DEFAULT: '#F59E0B',
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        // Dark indigo for backgrounds
        dark: {
          DEFAULT: '#1E1B4B',
          50: '#312E81',
          100: '#2E2A6E',
          200: '#28255D',
          300: '#23204D',
          400: '#1E1B4B',
          500: '#1A1740',
          600: '#151336',
          700: '#110F2B',
          800: '#0C0A20',
          900: '#070616',
        },
        // Hero orange from Sidekick mascot
        hero: {
          DEFAULT: '#D35400',
          50: '#FEF2E7',
          100: '#FDE6CF',
          200: '#FBCC9F',
          300: '#F9B36F',
          400: '#F7993F',
          500: '#F58000',
          600: '#D35400',
          700: '#A34100',
          800: '#732E00',
          900: '#431B00',
        },
        // Shared brand-family palette (matches automate.it.com)
        brand: {
          violet: '#7C3AED',
          purple: '#6D28D9',
          fuchsia: '#A21CAF',
          pink: '#EC4899',
          deep: '#4A1D6A',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #6D28D9 0%, #A21CAF 60%, #EC4899 130%)',
        'brand-gradient-text': 'linear-gradient(90deg, #7C3AED, #EC4899)',
      },
      fontFamily: {
        sans: ['Instrument Sans', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        heading: ['Bricolage Grotesque', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
      },
      borderRadius: {
        // Buttons, inputs and small art
        control: '10px',
        // Grouped frames and cards
        panel: '20px',
      },
      boxShadow: {
        // A lit window: the glow around a light screenshot on the night ground
        window: '0 0 0 6px rgb(246 189 75 / 0.06), 0 30px 80px -20px rgb(0 0 0 / 0.7), 0 0 110px rgb(246 189 75 / 0.2)',
        // Gold hover glow
        glow: '0 0 34px rgb(246 189 75 / 0.4)',
        menu: '0 24px 60px rgb(0 0 0 / 0.5)',
      },
      spacing: {
        // Height of the site header; a hero that runs under it uses -mt-header pt-header
        header: 'var(--header-h)',
        // Height of the footer's skyline; see .tuck-skyline
        skyline: 'var(--skyline-h)',
      },
      maxWidth: {
        // Page container (.wrap) and the long-form measure (.wrap-prose)
        wrap: '75rem',
        prose: '44rem',
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.gray.700'),
            '--tw-prose-headings': theme('colors.primary.DEFAULT'),
            '--tw-prose-links': theme('colors.secondary.DEFAULT'),
            '--tw-prose-bold': theme('colors.gray.900'),
            '--tw-prose-code': theme('colors.secondary.600'),
            '--tw-prose-pre-bg': theme('colors.dark.DEFAULT'),
            '--tw-prose-pre-code': theme('colors.gray.100'),
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            code: {
              backgroundColor: theme('colors.primary.50'),
              padding: '0.25rem 0.375rem',
              borderRadius: '0.25rem',
              fontWeight: '500',
            },
            'pre code': {
              backgroundColor: 'transparent',
              padding: '0',
            },
          },
        },
        invert: {
          css: {
            '--tw-prose-body': theme('colors.gray.300'),
            '--tw-prose-headings': theme('colors.white'),
            '--tw-prose-links': theme('colors.accent.400'),
            '--tw-prose-bold': theme('colors.white'),
            '--tw-prose-code': theme('colors.accent.300'),
          },
        },
        // Midnight Rooftop long-form text: class="prose prose-rooftop"
        rooftop: {
          css: {
            '--tw-prose-body': theme('colors.soft'),
            '--tw-prose-headings': theme('colors.cream'),
            '--tw-prose-lead': theme('colors.soft'),
            '--tw-prose-links': theme('colors.cream'),
            '--tw-prose-bold': theme('colors.cream'),
            '--tw-prose-counters': theme('colors.lilac'),
            '--tw-prose-bullets': theme('colors.gold.DEFAULT'),
            '--tw-prose-hr': theme('colors.line.DEFAULT'),
            '--tw-prose-quotes': theme('colors.cream'),
            '--tw-prose-quote-borders': theme('colors.gold.DEFAULT'),
            '--tw-prose-captions': theme('colors.muted'),
            '--tw-prose-kbd': theme('colors.cream'),
            '--tw-prose-kbd-shadows': '237 230 255',
            '--tw-prose-code': theme('colors.gold.bright'),
            '--tw-prose-pre-code': theme('colors.soft'),
            '--tw-prose-pre-bg': theme('colors.night.street'),
            '--tw-prose-th-borders': theme('colors.line.strong'),
            '--tw-prose-td-borders': theme('colors.line.DEFAULT'),
            fontSize: '1.0625rem',
            lineHeight: '1.75',
            maxWidth: theme('maxWidth.prose'),
            'h1, h2, h3, h4': {
              fontFamily: theme('fontFamily.heading').join(', '),
              fontWeight: '800',
              letterSpacing: '-0.022em',
              lineHeight: '1.1',
              textWrap: 'balance',
            },
            a: {
              fontWeight: '500',
              textDecorationColor: theme('colors.line.strong'),
              textUnderlineOffset: '0.3em',
              transition: 'color 0.2s, text-decoration-color 0.2s',
            },
            'a:hover': {
              color: theme('colors.gold.DEFAULT'),
              textDecorationColor: theme('colors.gold.DEFAULT'),
            },
            code: {
              backgroundColor: 'rgb(237 230 255 / 0.08)',
              fontWeight: '500',
            },
            pre: {
              border: `1px solid ${theme('colors.line.DEFAULT')}`,
              borderRadius: theme('borderRadius.control'),
            },
            'pre code': {
              backgroundColor: 'transparent',
            },
            blockquote: {
              fontStyle: 'normal',
              fontWeight: '400',
            },
            // A light screenshot in running text gets the lit-window edge
            img: {
              border: '1px solid rgb(246 189 75 / 0.35)',
              borderRadius: '12px',
            },
            'thead th': {
              color: theme('colors.lilac'),
              fontFamily: theme('fontFamily.mono').join(', '),
              fontSize: '0.75rem',
              fontWeight: '500',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
