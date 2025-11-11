/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#928DAB',
        secondary: '#1F1C2C',
      }
    },
  },
  plugins: [],
}
