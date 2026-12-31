import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", '"SF Pro Text"', '"Helvetica Neue"', "Arial", "sans-serif"],
      },
      colors: { ink: "#1d1d1f", sub: "#6e6e73", faint: "#f5f5f7", line: "#d2d2d7", accent: "#0066cc" },
    },
  },
  plugins: [],
} satisfies Config;
