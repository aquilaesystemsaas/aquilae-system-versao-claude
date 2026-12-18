import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F1318",
        "ink-2": "#171C24",
        gold: "#C5BC8E",
        "gold-dark": "#6B6535",
        "gold-light": "#DAD3B0",
        paper: "#F7F9FC",
        muted: "#5F6B7A",
        line: "#DCE2EA",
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
