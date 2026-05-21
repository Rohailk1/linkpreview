import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#191919',
          soft: '#37352F',
          muted: '#787774',
        },
        paper: {
          DEFAULT: '#FFFFFF',
          tint: '#FBFBFA',
          card: '#F7F6F3',
        },
        accent: '#2383E2',
        good: '#0F7B5A',
        fair: '#B07A1F',
        poor: '#C75A2B',
        damaged: '#B23A3A',
      },
      fontFamily: {
        sans: ['ui-sans-serif', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 15, 15, 0.04), 0 1px 1px rgba(15, 15, 15, 0.03)',
      },
    },
  },
  plugins: [],
};

export default config;
