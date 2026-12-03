/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Times New Roman"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        pmdf: {
          navy: '#0B2341',
          blue: '#133866',
          steel: '#1E4D84',
          gold: '#B88A2E',
          goldLight: '#F6EEDB',
        },
      },
    },
  },
  plugins: [],
}
