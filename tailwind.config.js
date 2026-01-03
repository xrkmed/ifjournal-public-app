/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#34be25",
          light: "#5abfd1",
          dark: "#1e7a9e",
        },
        background: "#ffffff",
      },
      fontFamily: {
        sans: ["System"],
      }
    },
  },
  plugins: [],
}
