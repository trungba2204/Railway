import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        // Institutional navy — restrained, used sparingly for hierarchy
        // (headings, active nav, links), not as a decorative fill.
        primary: {
          DEFAULT: '#0A1B33',
          hover: '#06152A',
          light: '#EBF0F6',
          darkest: '#06152A',
          50: '#EBF0F6',
          100: '#CBD8E6',
          600: '#0A1B33',
          700: '#06152A',
        },
        // Accent reserved for the single primary call-to-action per screen
        // and "needs attention" status — never decorative, never repeated.
        // Kept for internal/admin pages only — public pages use `secondary`.
        accent: {
          DEFAULT: '#8C2F1B',
          hover: '#6E2415',
          light: '#F5E9E5',
          50: '#F5E9E5',
          100: '#E5C6BB',
          600: '#8C2F1B',
          700: '#6E2415',
        },
        // Public-site action blue — CTAs, active nav underline, links,
        // buttons (Figma reference redesign). Does not replace `accent`.
        secondary: {
          DEFAULT: '#2F5FA8',
          hover: '#244A87',
          light: '#EAF1FA',
          // Brighter emphasis blue for hover/focus states — one step up in
          // intensity from `secondary`, still restrained (no neon/glow use).
          accent: '#1677D2',
        },
        surface: '#FFFFFF',
        background: '#F5F7FA',
        border: {
          DEFAULT: '#DCE4EE',
          strong: '#CFCAC5',
        },
        text: {
          primary: '#122B4A',
          secondary: '#54514D',
          muted: '#64748B',
        },
        success: {
          DEFAULT: '#1E6B3E',
          light: '#E7F2EB',
        },
        warning: {
          DEFAULT: '#8A5A00',
          light: '#F8EFDC',
        },
        danger: {
          DEFAULT: '#A32A21',
          light: '#F7E9E7',
        },
        info: {
          DEFAULT: '#2A5C8A',
          light: '#EAF1F8',
        },
      },
      spacing: {
        4.5: '1.125rem',
      },
      // Tight, near-square radii — institutional/editorial, not a rounded
      // consumer-app look. Nothing above 8px anywhere in the system.
      borderRadius: {
        sm: '2px',
        DEFAULT: '3px',
        md: '4px',
        lg: '6px',
      },
      // Kept deliberately minimal — one faint resting shadow, one for
      // hover/emphasis, one for overlays. No large ambient/glow shadows.
      boxShadow: {
        xs: '0 1px 2px 0 rgba(11, 37, 69, 0.05)',
        sm: '0 1px 3px 0 rgba(11, 37, 69, 0.07), 0 1px 2px -1px rgba(11, 37, 69, 0.07)',
        modal: '0 12px 28px -6px rgba(11, 37, 69, 0.18)',
      },
      // Editorial type scale: a genuine hero size for section leads plus
      // the existing UI scale, so marketing-style sections and dense
      // dashboard sections share one disciplined system.
      fontSize: {
        hero: ['2.75rem', { lineHeight: '3.25rem', fontWeight: '700', letterSpacing: '-0.01em' }],
        display: ['1.75rem', { lineHeight: '2.25rem', fontWeight: '700' }],
        h1: ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],
        h2: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        h3: ['1.0625rem', { lineHeight: '1.5rem', fontWeight: '600' }],
        body: ['0.9375rem', { lineHeight: '1.5rem', fontWeight: '400' }],
        'body-sm': ['0.8125rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        caption: ['0.75rem', { lineHeight: '1.125rem', fontWeight: '500' }],
        label: ['0.8125rem', { lineHeight: '1.125rem', fontWeight: '500' }],
      },
      // Small, reusable motion system — a "reveal" for section/content
      // entrance and a plain fade for staggered children. Used by the
      // public header/footer here and by homepage sections in a later
      // pass. Kept subtle (short travel, ease-out) per the "credible
      // institution, not a startup" brief; fully neutralized under
      // prefers-reduced-motion in globals.css.
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 550ms ease-out both',
        'fade-in': 'fade-in 500ms ease-out both',
      },
    },
  },
  plugins: [],
} satisfies Config
