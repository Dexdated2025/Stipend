/** @type {import('tailwindcss').Config} */
// Stipend design tokens. Every colour is a CSS variable set in src/styles/index.css,
// so one class reads right on paper (the site) and at night (the dashboard, the dark bands).
//   ink      charcoal, the text and the lines
//   paper    the ground: paper, paper-2 (cards), paper-3 (raised, inputs)
//   accent   royal electric blue: the system, approved, links, focus, charts
//   signal   tangerine: the one thing to act on, and anything blocked
const c = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: c("paper"), 2: c("paper-2"), 3: c("paper-3") },
        ink: { DEFAULT: c("ink"), 2: c("ink-2") },
        muted: c("muted"),
        accent: { DEFAULT: c("accent"), ink: c("accent-ink"), deep: c("accent-deep") },
        signal: { DEFAULT: c("signal"), ink: c("signal-ink"), deep: c("signal-deep") },
        ok: { DEFAULT: c("ok"), ink: c("ok-ink") },
        bad: { DEFAULT: c("bad"), ink: c("bad-ink") },
        night: { DEFAULT: c("night"), 2: c("night-2"), 3: c("night-3") },

        // Dashboard names. They read the same variables, so they follow the scope they sit in.
        bg: c("paper"),
        deep: c("deep"),
        surface: c("paper-2"),
        raised: c("paper-3"),
        lift: c("lift"),
        line: c("line"),
        fg: c("ink"),
        electric: {
          DEFAULT: c("accent"),
          300: c("accent-ink"),
          400: c("accent-ink"),
          600: c("accent"),
          900: c("accent-deep"),
        },
        tangerine: {
          DEFAULT: c("signal"),
          300: c("signal-ink"),
          400: c("signal-ink"),
          600: c("signal"),
          900: c("signal-deep"),
        },
        success: c("ok-ink"),
        danger: c("bad-ink"),
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        display: ["clamp(2.75rem, 4.2vw + 1rem, 5rem)", { lineHeight: "1.02", letterSpacing: "-0.03em" }],
        section: ["clamp(2rem, 2.4vw + 1rem, 3.25rem)", { lineHeight: "1.06", letterSpacing: "-0.025em" }],
        page: ["clamp(2rem, 1.4vw + 1.4rem, 2.75rem)", { lineHeight: "1.05", letterSpacing: "-0.025em" }],
        figure: ["clamp(2.25rem, 2.6vw + 1.2rem, 3.5rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        title: ["clamp(1.25rem, 0.6vw + 1rem, 1.5rem)", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        lead: ["clamp(1.125rem, 0.35vw + 1rem, 1.3125rem)", { lineHeight: "1.5" }],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
        "3xl": "28px",
      },
      boxShadow: {
        // Elevation by offset and blur, never a coloured glow.
        lift: "0 1px 2px rgb(var(--c-shade) / 0.06), 0 12px 32px -16px rgb(var(--c-shade) / 0.22)",
        float: "0 2px 4px rgb(var(--c-shade) / 0.08), 0 24px 48px -24px rgb(var(--c-shade) / 0.35)",
        inset: "inset 0 1px 0 rgb(255 255 255 / 0.08)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      maxWidth: {
        page: "1200px",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.32s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
