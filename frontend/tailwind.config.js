/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fdf2ff',
          100: '#f9e4ff',
          200: '#f3c8fe',
          300: '#e99dfc',
          400: '#da62f8',
          500: '#c534ee',
          600: '#a718d1',
          700: '#8b13ab',
          800: '#741289',
          900: '#601170',
        },
      },
    },
  },
  plugins: [],
};
