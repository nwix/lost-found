/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0ea5e9',
          dark: '#0284c7',
        }
      },
      boxShadow: {
        soft: '0 10px 20px -10px rgba(0,0,0,0.15)'
      }
    },
  },
  plugins: [],
}
