/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        scratch: {
          gold: '#F4D03F',
          visited: '#2ECC71',
          unvisited: '#C8D6C8',
          border: '#8B9D8B',
          bg: '#1A1A2E',
          panel: '#16213E',
          accent: '#0F3460',
          highlight: '#E94560',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
