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
        primary: {
          DEFAULT: '#7A1F2B',
          hover: '#631923',
          light: '#FBEEEF',
          50: '#FBEEEF',
          100: '#F3D6D9',
          600: '#7A1F2B',
          700: '#631923',
        },
        surface: '#FFFFFF',
        background: '#F7F6F5',
        border: {
          DEFAULT: '#E4E1DE',
          strong: '#CFCAC5',
        },
        text: {
          primary: '#20201F',
          secondary: '#575450',
          muted: '#8B8781',
        },
        success: {
          DEFAULT: '#1E7A46',
          light: '#E7F5EC',
        },
        warning: {
          DEFAULT: '#9A6400',
          light: '#FCF1DC',
        },
        danger: {
          DEFAULT: '#B3261E',
          light: '#FBEAE9',
        },
        info: {
          DEFAULT: '#2A5C8A',
          light: '#EAF1F8',
        },
      },
      spacing: {
        4.5: '1.125rem',
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(20, 19, 18, 0.04)',
        sm: '0 1px 3px 0 rgba(20, 19, 18, 0.06), 0 1px 2px -1px rgba(20, 19, 18, 0.06)',
        modal: '0 8px 24px -4px rgba(20, 19, 18, 0.14)',
      },
      fontSize: {
        display: ['1.75rem', { lineHeight: '2.25rem', fontWeight: '700' }],
        h1: ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],
        h2: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        h3: ['1.0625rem', { lineHeight: '1.5rem', fontWeight: '600' }],
        body: ['0.9375rem', { lineHeight: '1.5rem', fontWeight: '400' }],
        'body-sm': ['0.8125rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        caption: ['0.75rem', { lineHeight: '1.125rem', fontWeight: '500' }],
        label: ['0.8125rem', { lineHeight: '1.125rem', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
} satisfies Config
