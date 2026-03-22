/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', 'system-ui', 'sans-serif'],
        handwriting: ['"Ma Shan Zheng"', 'cursive', 'system-ui']
      }
    },
  },
  plugins: [],
}