/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#6dc9a0',
          600: '#5ab88e',
          700: '#3d9970',
          800: '#2d7a56',
          900: '#1e5f3f',
        },
        pastel: {
          green:  '#a8d5ba',
          mint:   '#c4e8d1',
          sage:   '#b5c9b5',
          cream:  '#faf9f6',
          peach:  '#f5e6d3',
        },
      },
    },
  },
  plugins: [],
};
