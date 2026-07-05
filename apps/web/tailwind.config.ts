import type { Config } from "tailwindcss";

/**
 * Brand tokens are CSS custom properties scoped by [data-brand] (see
 * globals.css). Tailwind color names below resolve through those variables,
 * so East Coast Homes / Cars sections restyle by swapping the attribute —
 * no component changes required.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "rgb(var(--c-cream) / <alpha-value>)", // warm white
        parchment: "rgb(var(--c-parchment) / <alpha-value>)", // slightly deeper warm white
        ink: "rgb(var(--c-ink) / <alpha-value>)", // deep charcoal
        "ink-soft": "rgb(var(--c-ink-soft) / <alpha-value>)", // muted body text
        accent: "rgb(var(--c-accent) / <alpha-value>)", // muted gold
        "accent-soft": "rgb(var(--c-accent-soft) / <alpha-value>)",
        line: "rgb(var(--c-line) / <alpha-value>)", // hairline borders
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        content: "72rem",
      },
      letterSpacing: {
        luxe: "0.18em",
      },
    },
  },
  plugins: [],
};

export default config;
