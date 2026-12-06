/**
 * Stipend's Astryx theme: the dashboard's design system, tuned to the brand.
 *   charcoal  #141518  the canvas (dark) and the ink (light)
 *   electric  #2B5BFF  the accent: selection, focus, links, charts
 *   tangerine #FF8A1F  the one action and anything blocked (warning)
 * Archivo for the interface, IBM Plex Mono for figures, addresses and code.
 */
import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

export const stipendTheme = defineTheme({
  name: "stipend",
  extends: neutralTheme,
  palette: themePalette({
    accent: "#2B5BFF",
    neutral: "#5E6370",
    warning: "#FF8A1F",
    danger: "#D64836",
    success: "#229A68",
    recipe: "astryx-oklch-v2",
  }),
  typography: {
    scale: { base: 15, ratio: 1.2 },
    body: { family: "Archivo Variable", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
    heading: { weight: "medium", weights: { 1: "medium", 2: "medium" } },
    code: { family: "IBM Plex Mono", fallbacks: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  },
  radius: { base: 4, multiplier: 2 },
  motion: { tempo: 0.85, character: "crisp" },
  tokens: {
    "--color-accent": ["#2B5BFF", "#2B5BFF"],
    "--color-on-accent": ["#FFFFFF", "#FFFFFF"],
    "--color-background-body": ["#F2F3F5", "#141518"],
    "--color-background-surface": ["#FCFCFD", "#1C1D22"],
    "--color-background-card": ["#FCFCFD", "#1C1D22"],
    "--color-background-popover": ["#FCFCFD", "#23242A"],
    "--color-background-muted": ["#E8EAEE", "#26272D"],
    "--color-text-primary": ["#141518", "#EDEEF1"],
    "--color-text-secondary": ["#454952", "#B4B8C2"],
    "--color-text-accent": ["#1F47D9", "#8FA8FF"],
    "--focus-outline-color": ["#2B5BFF", "#6B8CFF"],
  },
});
