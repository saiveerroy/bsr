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
        bsr: {
          red: "#C90000",
          "red-dark": "#A30000",
          "red-deep": "#8A0000",
          green: "#064B2B",
          "green-deep": "#04331D",
          "green-light": "#0C6B3F",
          "green-soft": "#E8F4E7",
          orange: "#FF7900",
          "orange-dark": "#D96200",
          gold: "#D49B27",
          "gold-light": "#F7C948",
          "gold-soft": "#FEF6E4",
          ivory: "#FAF9F5",
          border: "#E3E8E2",
          bg: "#F7F8F6",
          dark: "#202020",
          muted: "#707070",
        },
      },
      fontFamily: {
        sans: ["'Inter'", "'Segoe UI'", "system-ui", "sans-serif"],
        display: ["'Playfair Display'", "Georgia", "serif"],
        script: ["'Great Vibes'", "'Brush Script MT'", "cursive"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(6, 75, 43, 0.07), 0 2px 6px -1px rgba(0, 0, 0, 0.04)",
        "card-hover":
          "0 14px 32px -6px rgba(6, 75, 43, 0.14), 0 4px 12px -2px rgba(0, 0, 0, 0.06)",
        floating: "0 16px 40px -8px rgba(0, 0, 0, 0.14)",
        crimson: "0 10px 26px -6px rgba(201, 0, 0, 0.38)",
        emerald: "0 10px 26px -6px rgba(6, 75, 43, 0.32)",
      },
    },
  },
  plugins: [],
};

export default config;
