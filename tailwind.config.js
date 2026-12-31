/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        midnight: {
          950: '#060A16',
          900: '#0B1120',
          800: '#0F172A'
        }
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        'glass-light': '0 8px 32px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        'glow-cyan': '0 0 28px rgba(34, 211, 238, 0.35)',
        'glow-emerald': '0 0 28px rgba(16, 185, 129, 0.35)',
        'glow-violet': '0 0 28px rgba(139, 92, 246, 0.35)'
      },
      animation: {
        'float-slow': 'floatOrb 14s ease-in-out infinite',
        'float-reverse': 'floatOrbReverse 18s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite'
      },
      keyframes: {
        floatOrb: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(24px, -18px, 0) scale(1.06)' }
        },
        floatOrbReverse: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(-22px, 20px, 0) scale(0.95)' }
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.75' },
          '50%': { opacity: '1' }
        }
      }
    }
  },
  plugins: []
};
