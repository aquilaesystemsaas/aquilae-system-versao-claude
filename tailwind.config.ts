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
        muted: "var(--c-muted)",
        line: "var(--c-line)",
        // Cores que acompanham o modo claro/escuro (variáveis em globals.css). Prefira estas em tela nova.
        band: "var(--c-band)",
        card: "var(--c-card)",
        soft: "var(--c-soft)",
        hair: "var(--c-line)",
        tx: "var(--c-text)",
        tx2: "var(--c-t2)",
        accent: "var(--c-gold-text)",
      },
      fontFamily: {
        display: ["var(--font-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
