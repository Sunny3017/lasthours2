/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#E50914', // Netflix/Adult style red
        dark: '#141414',
        darker: '#0F0F0F',
        light: '#E5E5E5',
      },
    },
  },
  plugins: [],
}
