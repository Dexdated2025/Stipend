// Chart colours for Recharts, which takes SVG attributes rather than classes.
// They read the same variables as the rest of the dashboard, so charts follow the theme.
export const chart = {
  accent: "rgb(var(--c-accent))",
  signal: "rgb(var(--c-signal))",
  ink: "rgb(var(--c-ink))",
  muted: "rgb(var(--c-muted))",
  grid: "rgb(var(--c-ink) / 0.08)",
  axis: "rgb(var(--c-ink) / 0.14)",
  surface: "rgb(var(--c-paper))",
  cursor: "rgb(var(--c-ink) / 0.05)",
  tooltip: {
    background: "rgb(var(--c-paper-3))",
    border: "1px solid rgb(var(--c-ink) / 0.12)",
    borderRadius: 10,
    fontSize: 13,
    boxShadow: "0 12px 32px -16px rgb(0 0 0 / 0.6)",
    color: "rgb(var(--c-ink))",
  },
} as const;
