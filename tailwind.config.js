/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif']
      },
      colors: {
        navy: { 50: '#f1f4f9', 100: '#e1e8f2', 200: '#c3d0e3', 500: '#3a5a86', 700: '#1d3d68', 800: '#14325c', 900: '#0d2340' },
        accent: { 50: '#fdf3ea', 600: '#c8641e', 700: '#a65116' },
        leaf: { 50: '#edf6f0', 700: '#2f7a53' }
      }
    }
  },
  plugins: []
};
