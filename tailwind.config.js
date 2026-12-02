/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          900: "#1E3A8A",
          700: "#2563EB",
          500: "#3B82F6",
          100: "#EAF1FE",
        },
      },
    },
  },
  plugins: [],
};
