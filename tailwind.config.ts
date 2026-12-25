import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  safelist: [{ pattern: /^tag-(gold|blue|violet|amber|teal|green|red|gray)$/ }],
  theme: {
    extend: {
      colors: {
        ink: "#0E1620",
        "ink-2": "#18212D",
        gold: "rgb(var(--gold-rgb, 205 186 130) / <alpha-value>)",
        "gold-dark": "#76673B",
        "gold-light": "#DFCFA4",
        paper: "#F3F6FA",
        muted: "var(--c-muted)",
        line: "var(--c-line)",
        // Cores que acompanham o modo claro/escuro (variáveis em globals.css). Prefira estas em tela nova.
        band: "var(--c-band)",
        card: "var(--c-card)",
        soft: "var(--c-soft)",
        hair: "var(--c-line)",
        hair2: "var(--c-line2)",
        alt: "var(--c-alt)",
        raise: "var(--c-raise)",
        strong: "var(--c-strong)",
        bad: "var(--c-red-tx)",
        good: "var(--c-green-tx)",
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
