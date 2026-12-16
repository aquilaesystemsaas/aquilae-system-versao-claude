import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0C0D0E",
        "ink-2": "#171816",
        gold: "#B58B43",
        "gold-dark": "#8A6420",
        "gold-light": "#EACB89",
        paper: "#FCFBF8",
        muted: "#686963",
        line: "#E5E2DB",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
