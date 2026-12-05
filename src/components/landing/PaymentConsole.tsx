import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Check, CircleDashed, Hourglass, X } from "lucide-react";
import { evaluatePayment } from "@/lib/demo/mandate";
import { VENDORS } from "@/lib/demo/seed";
import type { Agent, CheckOutcome } from "@/lib/demo/types";
import { CHECK_LABELS, CheckStrip, cellsFrom } from "@/components/ui/CheckStrip";
import { LinkButton } from "@/components/ui/Button";
import { cn, shortHex, usd } from "@/lib/utils";

// The section runs the dashboard's real rule engine (src/lib/demo/mandate.ts) on one agent.
const AGENT: Agent = {
  id: "agt_7k2m9qxa",
  name: "research-agent",
  framework: "LangChain",
  wallet: "0x7c41a9e2b5d0c3f81e6a4b97d2c05f3e8a19e9a2",
  attestation: "0x3f9a1c77e04b5d28a6c9e1f3b70d4a5c9e2f1b8d6a3c0e7f",
  createdAt: "2026-09-01T00:00:00.000Z",
  status: "active",
  mandate: {
    dailyLimit: 2500,
    monthlyLimit: 40000,
    perTxCap: 500,
    approvalAbove: 350,
    allowedVendors: ["nimbus-llm", "quarry-search", "atlas-data"],
    hoursStart: 0,
    hoursEnd: 24,
  },
};
const TREASURY = { cash: 20300, inYield: 196100 };
const SHOWN = ["quarry-search", "nimbus-llm", "atlas-data", "forge-gpu"];
const vendors = SHOWN.map((id) => VENDORS.find((v) => v.id === id)!);
const SHORT: Record<string, string> = { "quarry-search": "Quarry Search", "nimbus-llm": "Nimbus LLM", "atlas-data": "Atlas Data", "forge-gpu": "Forge GPU" };

const PRESETS = [
  { vendor: "quarry-search", amount: 12.4, label: "$12.40 search" },
  { vendor: "nimbus-llm", amount: 420, label: "$420 inference" },
  { vendor: "atlas-data", amount: 640, label: "$640 data" },
  { vendor: "forge-gpu", amount: 90, label: "$90 GPU" },
];

const MANDATE_ROWS: Array<[string, string]> = [
  ["Daily budget", "$2,500"],
  ["30-day budget", "$40,000"],
  ["Per-payment cap", "$500"],
  ["Human approval above", "$350"],
  ["Hours", "Any time"],
];

/** A stable demo hash for the receipt, so the same payment always shows the same id. */
function receiptHash(seed: string) {
  let h1 = 0x811c9dc5,
    out = "0x";
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < seed.length; i++) h1 = Math.imul(h1 ^ seed.charCodeAt(i), 16777619) >>> 0;
    h1 = Math.imul(h1 ^ round, 2246822507) >>> 0;
    out += h1.toString(16).padStart(8, "0");
  }
  return out;
}

const OUTCOME_ICON: Record<CheckOutcome, typeof Check> = { pass: Check, hold: Hourglass, fail: X };

export function PaymentConsole() {
  const reduce = useReducedMotion();
  const [vendorId, setVendorId] = useState("quarry-search");
  const [amount, setAmount] = useState(12.4);
  const [shown, setShown] = useState(8);

  const vendor = vendors.find((v) => v.id === vendorId)!;
  const result = useMemo(
    () => evaluatePayment({ agent: AGENT, vendor, amount, at: new Date() }, [], TREASURY),
    [vendor, amount],
  );
  const key = `${vendorId}:${amount}`;

  // Each change replays the checks in order, one every 55ms, so the strip reads as the engine running.
  useEffect(() => {
    if (reduce) {
      setShown(8);
      return;
    }
    setShown(0);
    let k = 0;
    const id = window.setInterval(() => {
      k += 1;
      setShown(k);
      if (k >= 8) window.clearInterval(id);
    }, 55);
    return () => window.clearInterval(id);
  }, [key, reduce]);

  const visible = result.checks.slice(0, shown);
  const done = shown >= result.checks.length;
  const status = result.status;
  const title = status === "approved" ? "Approved" : status === "pending" ? "Waiting for a human" : "Blocked";
  const hash = receiptHash(key);

  return (
    <section id="how-it-works" aria-labelledby="console-title" className="night py-24 sm:py-32">
      <div className="page">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <h2 id="console-title" className="text-section">
            From agent to audit trail.
          </h2>
          <p className="max-w-[28rem] text-lead text-ink-2">
            This is the real rule engine, running in your browser. Send research-agent a payment.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 overflow-hidden rounded-3xl border border-ink/10 bg-paper-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Connect and Mandate: the agent and its rules */}
          <div className="border-b border-ink/10 p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <h3 className="text-[15px] font-medium text-muted [font-stretch:100%]">1. Connect</h3>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-lg text-ink">{AGENT.name}</p>
                <p className="mt-1 text-sm text-ink-2">LangChain agent of Halden Labs</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-ok-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
                Active
              </span>
            </div>
            <p className="mt-3 font-mono text-[13px] text-muted">{shortHex(AGENT.wallet, 10, 8)}</p>

            <h3 className="mt-10 text-[15px] font-medium text-muted [font-stretch:100%]">2. Mandate</h3>
            <dl className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
              {MANDATE_ROWS.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-[15px] text-ink-2">{k}</dt>
                  <dd className={cn("text-[15px] text-ink", v.startsWith("$") && "font-mono")}>{v}</dd>
                </div>
              ))}
              <div className="py-2.5">
                <dt className="text-[15px] text-ink-2">Vendors</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {AGENT.mandate.allowedVendors.map((id) => (
                    <span key={id} className="rounded-md bg-ink/[0.06] px-2 py-1 text-[13px] text-ink">
                      {VENDORS.find((v) => v.id === id)!.name}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {/* Pay and Prove: the request and the engine's answer */}
          <div className="p-6 sm:p-8">
            <h3 className="text-[15px] font-medium text-muted [font-stretch:100%]">3. Pay</h3>
            <fieldset className="mt-4">
              <legend className="sr-only">Vendor</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {vendors.map((v) => {
                  const on = v.id === vendorId;
                  const allowed = AGENT.mandate.allowedVendors.includes(v.id);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setVendorId(v.id)}
                      className={cn(
                        "flex h-[52px] flex-col items-start justify-center rounded-lg border px-3 text-left transition-colors duration-150",
                        on ? "border-accent bg-accent/10" : "border-ink/15 hover:border-ink/35 hover:bg-ink/[0.03]",
                      )}
                    >
                      <span className="whitespace-nowrap text-[14px] font-medium leading-tight text-ink">{SHORT[v.id]}</span>
                      <span className={cn("whitespace-nowrap text-[12px] leading-tight", allowed ? "text-muted" : "text-signal-ink")}>
                        {allowed ? v.category : "Not on the list"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5 flex items-center gap-4">
              <label htmlFor="console-amount" className="shrink-0 text-[15px] text-ink-2">
                Amount
              </label>
              <input
                id="console-amount"
                type="range"
                min={1}
                max={900}
                step={1}
                value={Math.round(amount)}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="h-11 w-full cursor-pointer accent-signal"
              />
              <output htmlFor="console-amount" className="w-28 shrink-0 text-right font-mono text-xl text-ink num">
                {usd(amount)}
              </output>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-muted">Try</span>
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setVendorId(p.vendor);
                    setAmount(p.amount);
                  }}
                  className="h-11 rounded-lg border border-ink/15 px-3 text-[14px] text-ink-2 transition-colors duration-150 hover:border-ink/35 hover:text-ink"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <h3 className="mt-10 text-[15px] font-medium text-muted [font-stretch:100%]">4. Prove</h3>
            <div className="mt-4 rounded-xl border border-ink/10 bg-paper p-5" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p
                  className={cn(
                    "font-display text-[26px] font-[560] leading-none tracking-[-0.02em] [font-stretch:112%]",
                    !done ? "text-muted" : status === "approved" ? "text-ink" : status === "pending" ? "text-accent-ink" : "text-signal-ink",
                  )}
                >
                  {done ? title : "Checking"}
                </p>
                <CheckStrip
                  size="lg"
                  cells={cellsFrom(visible)}
                  label={done ? `${result.checks.filter((c) => c.outcome === "pass").length} of 8 checks passed. ${result.reason}` : "Checking"}
                />
              </div>
              <p className="mt-2 min-h-[1.5em] text-[15px] text-ink-2">{done ? result.reason : " "}</p>

              <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4">
                {CHECK_LABELS.map((label, k) => {
                  const c = visible[k];
                  const Icon = c ? OUTCOME_ICON[c.outcome] : CircleDashed;
                  return (
                    <li key={label} className="flex items-center gap-2 text-[14px]" title={c?.detail}>
                      <Icon
                        aria-hidden
                        className={cn(
                          "h-4 w-4 shrink-0",
                          !c && "text-ink/25",
                          c?.outcome === "pass" && "text-accent-ink",
                          c?.outcome === "hold" && "text-accent-ink",
                          c?.outcome === "fail" && "text-signal-ink",
                        )}
                      />
                      <span className={c ? "text-ink" : "text-muted"}>{label}</span>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-5 flex flex-col gap-1 border-t border-dashed border-ink/15 pt-4 text-[13px] sm:flex-row sm:items-center sm:justify-between">
                <span className="text-muted">
                  {status === "approved" ? "Signed by research-agent, logged to its Passport" : "Logged to research-agent's Passport"}
                </span>
                <span className="text-muted">
                  Demo receipt <span className="font-mono text-ink-2">{shortHex(hash, 6, 4)}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-ink-2">The dashboard has six agents, 30 days of payments and a payment simulator.</p>
          <LinkButton to="/app" viewTransition variant="halo" size="lg">
            Open the dashboard
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
