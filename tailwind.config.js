/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./hooks/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        surface2: "rgb(var(--surface-2) / <alpha-value>)",
        sidebar: "rgb(var(--sidebar) / <alpha-value>)",
        track: "rgb(var(--track) / <alpha-value>)",
        hero: "rgb(var(--hero) / <alpha-value>)",
        forest: {
          DEFAULT: "rgb(var(--forest) / <alpha-value>)",
          dark: "rgb(var(--forest-dark) / <alpha-value>)",
          soft: "rgb(var(--forest-soft) / <alpha-value>)",
          pale: "rgb(var(--forest-pale) / <alpha-value>)",
        },
        lime: "rgb(var(--lime) / <alpha-value>)",
        sand: "rgb(var(--sand) / <alpha-value>)",
        amberSoft: "rgb(var(--amber-soft) / <alpha-value>)",
        amberFg: "rgb(var(--amber-fg) / <alpha-value>)",
        blueSoft: "rgb(var(--blue-soft) / <alpha-value>)",
        blueFg: "rgb(var(--blue-fg) / <alpha-value>)",
        roseSoft: "rgb(var(--rose-soft) / <alpha-value>)",
        roseFg: "rgb(var(--rose-fg) / <alpha-value>)",
        dangerBg: "rgb(var(--danger-bg) / <alpha-value>)",
        dangerFg: "rgb(var(--danger-fg) / <alpha-value>)",
        successBorder: "rgb(var(--success-border) / <alpha-value>)",
        warnBg: "rgb(var(--warn-bg) / <alpha-value>)",
        warnBorder: "rgb(var(--warn-border) / <alpha-value>)",
        warnFg: "rgb(var(--warn-fg) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter Variable", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Instrument Serif", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0, 0, 0, 0.04), 0 12px 32px rgba(0, 0, 0, 0.05)",
        float: "0 24px 60px rgba(0, 0, 0, 0.22)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
