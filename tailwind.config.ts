import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vermillion: {
          DEFAULT: "#C73E3A",
          50: "#FDEAEA",
          100: "#F9D0D0",
          200: "#F4A8A5",
          300: "#ED7B74",
          400: "#E24F44",
          500: "#C73E3A",
          600: "#A62E2A",
          700: "#85221F",
          800: "#631819",
          900: "#4A1214",
        },
        ink: {
          DEFAULT: "#2C2C2C",
          50: "#F5F5F5",
          100: "#E8E8E8",
          200: "#D4D4D4",
          300: "#B0B0B0",
          400: "#888888",
          500: "#666666",
          600: "#444444",
          700: "#2C2C2C",
          800: "#1A1A1A",
          900: "#0D0D0D",
        },
        gold: {
          DEFAULT: "#D4A84B",
          50: "#FCF8E8",
          100: "#F8EFC5",
          200: "#F2DE8E",
          300: "#ECCD57",
          400: "#E5BC20",
          500: "#D4A84B",
          600: "#B08A2E",
          700: "#8B6B22",
          800: "#674C17",
          900: "#422D0E",
        },
        ricePaper: {
          DEFAULT: "#F5F0E8",
          50: "#FDFCFA",
          100: "#F5F0E8",
          200: "#E8E0D0",
          300: "#D8CCBA",
          400: "#C4B5A0",
          500: "#B09E88",
          600: "#9C8770",
          700: "#887058",
          800: "#745A45",
          900: "#5F4535",
        },
      },
      fontFamily: {
        serif: ["Noto Serif SC", "Songti SC", "SimSun", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
