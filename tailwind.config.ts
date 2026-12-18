import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F1318",
        "ink-2": "#171C24",
        gold: "#CFB677",
        "gold-dark": "#7A6226",
        "gold-light": "#E3D2A3",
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
