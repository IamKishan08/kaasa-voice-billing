/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"Noto Sans Tamil"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: { 950: '#0b0b1a', 900: '#12122a', 800: '#1c1c3d', 700: '#2a2a55' },
        saffron: { 50: '#fff8ec', 100: '#ffefd2', 300: '#ffd08a', 400: '#ffb547', 500: '#ff9f1c', 600: '#e8840a' },
      },
      boxShadow: { soft: '0 8px 30px -12px rgba(18,18,42,0.25)' },
    },
  },
  plugins: [],
};
