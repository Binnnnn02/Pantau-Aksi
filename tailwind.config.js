/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A8A', // Biru Tua
          dark: '#1E293B',
          light: '#3B82F6',
        }
      }
    },
  },
  plugins: [],
}