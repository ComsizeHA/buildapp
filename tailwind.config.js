/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#ff6b35',
        dark: '#1a1a2e',
        amber: '#f59e0b',
      },
    },
  },
  plugins: [],
}
