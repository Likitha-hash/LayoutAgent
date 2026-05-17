/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Indigo brand
        brand: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        // Light surface scale
        surface: {
          0:  '#f6f7fb',
          1:  '#ffffff',
          2:  '#f1f3f9',
          3:  '#e8ebf3',
          4:  '#dde1ec',
        },
        // Foreground / text
        ink: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
        },
        // Soft accents
        accent: {
          amber:   '#f59e0b',
          emerald: '#10b981',
          rose:    '#f43f5e',
          violet:  '#8b5cf6',
          sky:     '#0ea5e9',
        },
      },
      fontFamily: {
        display: ['Syne', 'system-ui', 'sans-serif'],
        body:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'soft':       '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
        'panel':      '0 1px 3px rgba(15, 23, 42, 0.04), 0 8px 24px -8px rgba(15, 23, 42, 0.10)',
        'lifted':     '0 12px 28px -10px rgba(99, 102, 241, 0.20), 0 4px 12px -4px rgba(15, 23, 42, 0.08)',
        'ring-brand': '0 0 0 4px rgba(99, 102, 241, 0.15)',
        'ring-amber': '0 0 0 4px rgba(245, 158, 11, 0.20)',
      },
      animation: {
        'slide-in':  'slideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in':   'fadeIn 0.3s ease-out',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
        'shimmer':   'shimmer 1.8s infinite linear',
      },
      keyframes: {
        slideIn: {
          '0%':   { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',   opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseDot: {
          '0%,100%': { transform: 'scale(1)',   opacity: '0.5' },
          '50%':     { transform: 'scale(1.4)', opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'dot-grid':
          'radial-gradient(circle, rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '20px 20px',
      },
    },
  },
  plugins: [],
};
