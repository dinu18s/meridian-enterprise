import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050B18',
          900: '#0A1328',
          800: '#111D3B',
          700: '#1A2B52',
          600: '#243B6E',
        },
        brand: {
          blue: '#2563EB',
          'blue-light': '#60A5FA',
          violet: '#7C3AED',
          'violet-light': '#A78BFA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(5, 11, 24, 0.08)',
        'enterprise-sm': '0 1px 3px rgba(10, 19, 40, 0.06), 0 1px 2px rgba(10, 19, 40, 0.04)',
        'enterprise-md': '0 10px 30px -10px rgba(10, 19, 40, 0.12)',
        'enterprise-lg': '0 24px 48px -12px rgba(10, 19, 40, 0.18)',
        glow: '0 0 32px rgba(124, 58, 237, 0.25)',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.14) 1px, transparent 0)',
      },
    },
  },
  plugins: [],
};

export default config;
