/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          peach: {
            light: "#FFF4EF",
            bg: "#FEE9E1",
            DEFAULT: "#FD7E50",
            dark: "#E35A2A"
          },
          mint: {
            light: "#F0FAF4",
            bg: "#E6F5EC",
            DEFAULT: "#3E9B77",
            dark: "#2A7256"
          },
          lavender: {
            light: "#F7F5FE",
            bg: "#F0EDFD",
            DEFAULT: "#7A5CF0",
            dark: "#5B3ECE"
          },
          lemon: {
            light: "#FFFDF0",
            bg: "#FEF9E5",
            DEFAULT: "#E5BA09",
            dark: "#B89400"
          },
          clay: {
            bg: "#F8F6F2",
            dark: "#EFECE6"
          },
          dark: "#1A1917",
          cream: "#FAF8F5"
        }
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "sans-serif"],
        heading: ["'Syne'", "sans-serif"],
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'spin-slow': 'spin 12s linear infinite',
        'bounce-slow': 'bounce 4s infinite',
      }
    },
  },
  plugins: [],
}
