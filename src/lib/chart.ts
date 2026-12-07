// Chart colours for Recharts, which takes SVG attributes rather than classes.
// They read the same variables as the rest of the dashboard, so charts follow the theme.
export const chart = {
  accent: "rgb(var(--c-accent))",
  signal: "rgb(var(--c-signal))",
  ink: "rgb(var(--c-ink))",
  muted: "rgb(var(--c-muted))",
  grid: "rgb(var(--c-ink) / 0.08)",
  axis: "rgb(var(--c-ink) / 0.14)",
  surface: "rgb(var(--c-paper-2))",
  cursor: "rgb(var(--c-ink) / 0.05)",
  tooltip: {
    background: "rgb(var(--c-paper-2))",
    border: "1px solid rgb(var(--c-ink) / 0.12)",
    borderRadius: 10,
    fontSize: 13,
    boxShadow: "0 12px 32px -16px rgb(var(--c-shade) / 0.3)",
    color: "rgb(var(--c-ink))",
  },
} as const;
