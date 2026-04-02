/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E5C97A',
          dark: '#A07830',
        },
        dark: {
          DEFAULT: '#0F0F0F',
          card: '#1A1A1A',
          border: '#2A2A2A',
          muted: '#6B6B6B',
        }
      }
    },
  },
  plugins: [],
}

