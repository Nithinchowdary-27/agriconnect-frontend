/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1F6F43',
          dark: '#1B3A2D',
          light: '#2d8b58',
          subtle: '#EBF4EE',
        },
        agri: {
          bg: '#F7FAF7',
          dark: '#1B3A2D',
          amber: '#E08316',
          amberLight: '#FEF3C7',
          sky: '#0284C7',
          skyLight: '#E0F2FE',
          card: '#FFFFFF',
          border: '#E2E8F0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
