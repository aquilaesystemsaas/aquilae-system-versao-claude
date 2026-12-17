import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15130F",
        "ink-2": "#1E1C17",
        gold: "#BF9F6E",
        "gold-dark": "#7A5E33",
        "gold-light": "#D6BE97",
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
