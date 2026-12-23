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
          "green-light": "#0C6B3F",
          "green-soft": "#E8F4E7",
          orange: "#FF7900",
          "orange-dark": "#D96200",
          bg: "#F7F8F6",
          dark: "#202020",
          muted: "#707070",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "'Segoe UI'", "system-ui", "sans-serif"],
        display: ["'Playfair Display'", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(6, 75, 43, 0.07), 0 2px 6px -1px rgba(0, 0, 0, 0.04)",
        "card-hover":
          "0 14px 32px -6px rgba(6, 75, 43, 0.14), 0 4px 12px -2px rgba(0, 0, 0, 0.06)",
        floating: "0 16px 40px -8px rgba(0, 0, 0, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
