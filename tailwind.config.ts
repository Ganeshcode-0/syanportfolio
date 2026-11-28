import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
        display: ['var(--font-poppins)', 'Poppins', 'sans-serif'],
      },
      colors: {
        brand: {
          green: '#10b981',
          greenDark: '#059669',
          greenLight: '#4ade80',
          lime: '#86efac',
          // Aliased for full backwards compatibility
          purple: '#10b981',
          purpleDark: '#059669',
          purpleLight: '#4ade80',
        },
      },
    },
  },
  plugins: [],
};

export default config;
