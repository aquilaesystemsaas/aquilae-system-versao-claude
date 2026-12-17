import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0C0D0E",
        "ink-2": "#171816",
        gold: "#E8B864",
        "gold-dark": "#8A6420",
        "gold-light": "#F6D99A",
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
