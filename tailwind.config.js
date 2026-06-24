/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#16a34a", // green
        dark: "#0a0a0a",
      },
    },
  },
  plugins: [],
};