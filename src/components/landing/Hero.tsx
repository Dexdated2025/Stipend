import { useState } from "react";
import { buttonClass, LinkButton } from "@/components/ui/Button";
import { CheckStrip, type StripCell } from "@/components/ui/CheckStrip";
import { MandateFigure, TourToggle, type MandateState } from "@/components/visuals/Hairline";

const PASSED: StripCell[] = Array(8).fill("pass");
const HELD: StripCell[] = ["pass", "pass", "fail", "idle", "idle", "idle", "idle", "idle"];
const STACK = [
  ["Base", "settlement"],
  ["USDC", "unit of account"],
  ["x402", "agent payments"],
  ["ERC-4337", "smart accounts"],
  ["MCP", "agent tooling"],
];

export function Hero() {
  const [state, setState] = useState<MandateState>("rest");
  const [touring, setTouring] = useState(true);
  const held = state === "held";

  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="page grid min-h-[calc(100svh-88px)] grid-cols-1 items-center gap-x-14 gap-y-6 pb-12 pt-28 lg:grid-cols-[minmax(0,5.4fr)_minmax(0,6.6fr)] lg:pb-16 lg:pt-24">
        <div className="max-w-[34rem]">
          <h1 id="hero-title" className="text-[clamp(2.75rem,3.3vw+1rem,4.25rem)] leading-[1.02] tracking-[-0.03em]">
            The mandate layer for AI agents.
          </h1>
          <p className="mt-6 max-w-[30rem] text-lead text-ink-2">
            Every agent payment is checked against your rules, signed and on record.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href="#design-partners" className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
              Become a design partner
            </a>
            <LinkButton to="/app" viewTransition variant="halo" size="lg" className="w-full sm:w-auto">
              Launch demo
            </LinkButton>
          </div>
          <p className="mt-4 text-sm text-muted">Private beta. USDC on Base.</p>
        </div>

        <figure className="relative mx-auto w-full max-w-[720px] lg:-mr-6">
          <MandateFigure onState={setState} touring={touring} className="-my-8 sm:-my-12 lg:-ml-[8%] lg:w-[116%] lg:max-w-none" />
          <figcaption className="relative mt-2 border-t border-ink/10 pt-4">
            <div className="flex items-start justify-between gap-4">
              <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink" aria-live="polite">
                <CheckStrip
                  cells={held ? HELD : PASSED}
                  size="sm"
                  label={held ? "Blocked at check 3 of 8, the per-payment cap" : "8 of 8 checks passed"}
                />
                <span>
                  <span className={held ? "font-medium text-signal-ink" : "font-medium text-accent-ink"}>
                    {held ? "Blocked at the cap:" : "Approved, 8 of 8 checks:"}
                  </span>{" "}
                  <span className="font-mono">research-agent</span> {held ? "tried Atlas Data" : "paid Quarry Search"}{" "}
                  <span className="font-mono">{held ? "$640" : "$12.40"}</span>
                </span>
              </p>
              <TourToggle on={touring} onChange={setTouring} className="-mr-2 -mt-2.5 shrink-0" />
            </div>
            <p className="mt-2 text-sm text-ink-2">Point at the tray. The agent goes anywhere inside its mandate and stops at the rim.</p>
          </figcaption>
        </figure>
      </div>

      <div className="border-y border-ink/10">
        <div className="page">
          <h2 className="sr-only">Built on open standards</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 py-6 sm:grid-cols-3 md:grid-cols-5">
            {STACK.map(([name, role]) => (
              <div key={name} className="flex items-baseline gap-2.5">
                <dt className="font-display text-[19px] font-[560] tracking-[-0.01em] text-ink [font-stretch:112%]">{name}</dt>
                <dd className="text-[14px] text-muted">{role}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
