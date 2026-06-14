/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        night: {
          950: '#060E1F',
          900: '#0B1D3A',
          800: '#122A4E',
          700: '#1A3761',
          600: '#244678',
        },
        lamp: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          300: '#FDE047',
          400: '#F9C74F',
          500: '#F59E0B',
        },
        alert: {
          400: '#FF8A8A',
          500: '#FF6B6B',
          600: '#EE4B4B',
        },
        teal: {
          400: '#4ECDC4',
          500: '#2DD4BF',
        }
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"Source Han Sans CN"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glow-amber': '0 0 20px rgba(249, 199, 79, 0.25)',
        'glow-alert': '0 0 24px rgba(255, 107, 107, 0.35)',
        'glow-teal': '0 0 20px rgba(78, 205, 196, 0.25)',
        'inner-soft': 'inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(0,0,0,0.2)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { opacity: '0.85' },
          '50%': { opacity: '1' },
        },
      },
      backgroundImage: {
        'grid-night': 'linear-gradient(rgba(78, 205, 196, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(78, 205, 196, 0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-40': '40px 40px',
      },
    },
  },
  plugins: [],
};
