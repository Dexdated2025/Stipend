# AGENTS.md

Instructions for AI coding agents (ChatGPT Codex, Claude Code, Cursor and similar) working on this repo.

## Project

Stipend marketing site plus a simulated product demo. Static single-page app, no backend except a Supabase table for signups.

- Stack: Vite 8, React 19, TypeScript 5.9 (strict), Tailwind CSS 3.4, React Router 7, Motion (motion/react), Recharts 3, lucide-react, wagmi 3 + viem 2 (Base Sepolia only).
- Dashboard design system: Astryx (`@astryxdesign/core`) with the Stipend theme in `src/themes/stipend/`. The dashboard uses its Theme, Dialog, Layout, Switch and SegmentedControl; Tailwind utilities on the same tokens do the rest.
- Hero figure: a Hairline line figure (`src/lib/hairline/`), mounted by `src/components/visuals/Hairline.tsx`.
- Fonts are self-hosted from npm (`@fontsource-variable/archivo`, `@fontsource/ibm-plex-mono`). No Google Fonts request.
- Design principle: for every piece of text ask "Do we need words, or can a visual do the job?" Keep landing body copy under 220 words. No explanatory paragraphs in the dashboard.
- Routes: `/` landing, `/app/*` demo dashboard (lazy-loaded), `*` 404.
- Demo state lives in `src/lib/demo/store.tsx` (React context + localStorage key `stipend-demo-v1`).
- The payment rule engine is `src/lib/demo/mandate.ts`. Keep it pure and covered by `mandate.test.ts`.

## Commands

```bash
npm install
npm run dev        # local dev server on :5173
npm run build      # tsc --noEmit && vite build. Must pass before you finish.
npm test           # vitest. Must pass before you finish.
```

## Rules

1. **Copy style:** short, plain English. **Never use em dashes** in any user-facing text. Use commas, full stops or colons.
2. **Colours:** three brand colours, three jobs, all as tokens in `src/styles/index.css` (RGB channels) mapped in `tailwind.config.js`.
   - Charcoal `#141518` is the ink on the site's light paper (`paper`, `paper-2`, `paper-3`, `ink`, `ink-2`, `muted`) and the ground of the dark bands (the `.night` scope flips the same tokens). The dashboard sits on the same light paper as the site, with its own charcoal bands: the honesty strip, the float band on Overview and the dry-run console on Mandates.
   - Royal electric blue `#2B5BFF` (`accent`, text in `accent-ink`) is the system: passed checks, approval, selection, links, focus, charts.
   - Tangerine `#FF8A1F` (`signal`, text in `signal-ink`) is the one thing to act on: the primary button, a blocked check, the approvals queue. A few percent of any screen.
   - No glows, gradients, glass or coloured shadows. Depth comes from surface steps and hairlines. Never write a hex in a class: use a token. Recharts takes the values in `src/lib/chart.ts`.
3. **Buttons:** use `Button` / `LinkButton` / `buttonClass` from `src/components/ui/Button.tsx`. Variants: `primary` (tangerine, one per view), `solid` (ink), `halo` (outlined), `ghost`, `danger`. Marketing buttons are 44 to 52px tall; dashboard controls 32 to 40px.
3a. **Type:** Archivo for everything, set wide (`font-stretch: 112%`) for headings; IBM Plex Mono only for figures, addresses and code. Sentence case everywhere: no uppercase tracked labels, no eyebrows above headings, no middle-dot meta strings, no arrows glued to link text.
3b. **Motion:** motion answers an action (a new check, a toggle, a changed number). No scroll reveals, no loops. The one ambient loop is the hero figure's tour, which has a pause button and stops under reduced motion. Animate transform and opacity only.
3c. **Signature:** the eight-check strip (`src/components/ui/CheckStrip.tsx`) shows the mandate's checks wherever a payment is shown. For a stored payment, rebuild it with `cellsFromPayment()`; for a live run, use `cellsFrom()` on the engine's checks. The Hairline kernel `src/lib/hairline/kernel.js` is never edited; change the figure in `src/lib/hairline/mandate.js`.
3d. **Dashboard layout:** pages use `PageHeader`, `Panel`, `Figure` and `PaymentLedger` from `src/components/app/Shared.tsx`. Lists are ledgers (hairline rows, mono figures right-aligned), not cards. The header is the site's floating pill; the one `primary` button in every view is Simulate payment in that pill.
4. **Imports:** use the `@/` alias for anything under `src/`. Files inside `src/lib/demo/` import each other relatively.
5. **Demo data:** if you change the shape of `DemoState`, bump `DEMO_VERSION` in `src/lib/demo/seed.ts` so stored browser state resets.
6. **New mandate rules:** add the rule id to `RuleId` in `types.ts`, add the check in `evaluatePayment()` in the right order, and add a test.
7. **Honesty labels:** keep the "Demo mode. Simulated data" banner in `/app`, the footer disclaimer, and the "Illustrative only. Rates vary and are not guaranteed." note on any yield figure.
8. **Secrets:** only `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (public anon/publishable key), `VITE_CONTACT_EMAIL` and `VITE_BASE_SEPOLIA_RPC_URL` go in env. Never add a service-role key or any private key to the frontend.
8b. **Web3:** testnet only. Base Sepolia (84532) and Circle test USDC `0x036CbD53842c5426634e7929541eC2318f3dCF7e`. Never add mainnet chains or mainnet token addresses without an explicit decision. Use wagmi v3 `mutate`/`mutateAsync`, not the deprecated names.
9. **Accessibility:** keep labels on inputs, `aria-label` on icon-only buttons, and visible focus rings.
10. Keep pages responsive down to 360px wide.

## Where things are

| Change | File |
|---|---|
| Landing copy and sections | `src/components/landing/*` |
| Hero figure (the mark, live) | `src/lib/hairline/mandate.js`, `src/components/visuals/Hairline.tsx` |
| Live rule-engine console on the landing | `src/components/landing/PaymentConsole.tsx` |
| Design tokens | `src/styles/index.css`, `tailwind.config.js` |
| Dashboard theme (Astryx) | `src/themes/stipend/stipendTheme.ts`, then `npx astryx theme build src/themes/stipend/stipendTheme.ts` |
| Wallet, network, balances | `src/lib/web3/*`, `src/components/web3/*` |
| Mandate signing (EIP-712) | `src/lib/web3/mandateSignature.ts`, `src/components/web3/SignMandateButton.tsx` |
| On-chain settlement | `src/lib/web3/settle.ts`, wired in `src/components/app/Simulator.tsx` |
| Testnet page | `src/pages/app/Testnet.tsx` |
| Signup fields / validation / Supabase call | `src/lib/signups.ts`, `src/components/landing/DesignPartnerForm.tsx`, `supabase/migrations/*` |
| Header pill, honesty strip, layout | `src/components/app/AppShell.tsx` |
| Ledger, page header, panels, figures | `src/components/app/Shared.tsx` |
| Dry-run console on Mandates | `src/components/app/MandateTester.tsx` |
| Payment simulator | `src/components/app/Simulator.tsx` |
| Seed agents, vendors, payments | `src/lib/demo/seed.ts` |
| KPIs and chart data | `src/lib/demo/selectors.ts` |
| SEO / meta / fonts | `index.html` |

<!-- ASTRYX:START -->
Astryx v0.7.19 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
