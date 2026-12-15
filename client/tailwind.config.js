/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      colors: {
        ink: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          850: '#172033',
          900: '#0f172a',
          950: '#020617'
        },
        // Violet: the brand colour. Progress, primary actions, focus.
        accent: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065'
        },
        // Marigold: used sparingly for offers and the one highlight on a page.
        marigold: {
          100: '#fdf0d5',
          300: '#f5cd7d',
          400: '#efb655',
          500: '#e9a23b',
          600: '#c9811f',
          700: '#9d6116'
        }
      },
      boxShadow: {
        soft: '0 1px 0 0 rgb(15 23 42 / 0.04), 0 1px 2px 0 rgb(15 23 42 / 0.05)',
        lift: '0 12px 32px -12px rgb(15 23 42 / 0.18), 0 2px 6px -2px rgb(15 23 42 / 0.06)',
        glow: '0 1px 0 0 rgb(255 255 255 / 0.12) inset, 0 1px 2px 0 rgb(46 16 101 / 0.35)',
        board: '0 40px 80px -32px rgb(15 23 42 / 0.28), 0 0 0 1px rgb(15 23 42 / 0.06)'
      },
      backgroundImage: {
        // Kept as no-ops for any remaining references; the dot-grid and glow look was retired.
        'dot-grid': 'none',
        'dot-grid-dark': 'none',
        'accent-glow': 'none'
      },
      backgroundSize: {
        'dot-grid': '24px 24px'
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-out',
        'slide-up': 'slideUp 240ms ease-out'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      }
    }
  },
  plugins: []
};
