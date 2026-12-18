import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F1318",
        "ink-2": "#171C24",
        gold: "#7BA3CC",
        "gold-dark": "#2F5F8F",
        "gold-light": "#A9C5E2",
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
