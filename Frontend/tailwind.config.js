/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#bcddff',
          300: '#8ec8ff',
          400: '#58a9ff',
          500: '#2f86ff',
          600: '#1864f7',
          700: '#114fe3',
          800: '#1440b8',
          900: '#163a91',
          950: '#0d2153',
        },
        koko: {
          blue: '#1864f7',
          deep: '#0d2153',
          purple: '#7c3aed',
          cyan: '#06b6d4',
          accent: '#10b981',
          card: '#ffffff',
          bg: '#f8fafc',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow-blue': '0 10px 25px -5px rgba(24, 100, 247, 0.3)',
        'glow-purple': '0 10px 25px -5px rgba(124, 58, 237, 0.3)',
        'card-soft': '0 4px 20px -2px rgba(15, 23, 42, 0.06)',
      }
    },
  },
  plugins: [],
}
