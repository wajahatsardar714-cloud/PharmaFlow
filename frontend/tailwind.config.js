/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tealbrand: {
          50: '#e5f4f3',
          100: '#c1e4e1',
          200: '#95d1cc',
          300: '#63bbb3',
          400: '#33a69a',
          500: '#008080',
          600: '#006b6b',
          700: '#005656',
          800: '#003f3f',
          900: '#002b2b'
        }
      },
      boxShadow: {
        soft: '0 20px 50px -20px rgba(5, 150, 132, 0.35)'
      }
    }
  },
  plugins: []
};
