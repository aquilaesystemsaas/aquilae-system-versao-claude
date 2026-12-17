import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15130F",
        "ink-2": "#1E1C17",
        gold: "#CDA862",
        "gold-dark": "#8A6420",
        "gold-light": "#E1C48A",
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
