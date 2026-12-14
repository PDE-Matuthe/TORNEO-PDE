import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        brand: {
          bg: '#741415',
          surface: '#5a0e0f',
          'surface-alt': '#470a0b',
          obsidian: '#160405',
          border: '#94292a',
          cream: '#e1d9d4',
          'cream-bright': '#f5f0eb',
          'cream-muted': '#ccb9b3',
          gray: '#e1d9d4',
          'gray-muted': '#ccb9b3',
          red: '#8f1d1e',
          'red-hover': '#a82425',
          'red-dark': '#470a0b',
        },
      },
    },
  },
  plugins: [],
}

export default config
