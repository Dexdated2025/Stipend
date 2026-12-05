import { useState } from "react";
import { PassportCard } from "@/components/visuals/PassportCard";
import { SweepTank } from "@/components/visuals/SweepTank";
import { cn, usdWhole } from "@/lib/utils";

/** Three captures of the product, each with what it is and what it does. */
export function Modules() {
  return (
    <section id="product" aria-labelledby="modules-title" className="py-24 sm:py-32">
      <div className="page">
        <h2 id="modules-title" className="max-w-[18ch] text-section">
          Three modules. One wallet per agent.
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <figure className="flex flex-col rounded-3xl border border-ink/10 bg-paper-2 p-6 sm:p-8 lg:col-span-7 lg:row-span-2">
            <CapTrack />
            <RuleRow />
            <figcaption className="pt-8">
              <h3 className="text-title">Guardrails</h3>
              <p className="mt-2 max-w-[40ch] text-[17px] text-ink-2">
                Rules checked before money moves: budgets, caps, vendors, hours and a kill switch.
              </p>
            </figcaption>
          </figure>

          <figure className="flex flex-col lg:col-span-5">
            <PassportCard
              data={{
                name: "research-agent",
                id: "agt_7k2m9qxa",
                owner: "Halden Labs",
                wallet: "0x7c41a9e2b5d0c3f81e6a4b97d2c05f3e8a19e9a2",
                attestation: "0x3f9a1c77e04b5d28a6c9e1f3b70d4a5c9e2f1b8d6a3c0e7f",
                network: "Base",
                issued: "Issued Nov 2026",
                status: "active",
              }}
            />
            <figcaption className="pt-6">
              <h3 className="text-title">Passport</h3>
              <p className="mt-2 text-[17px] text-ink-2">Proof of who paid, and on whose authority.</p>
            </figcaption>
          </figure>

          <figure className="flex flex-col rounded-3xl border border-ink/10 bg-paper-2 p-6 sm:p-8 lg:col-span-5">
            <SweepControl />
            <figcaption className="pt-6">
              <h3 className="text-title">
                Sweep <span className="ml-1 align-middle text-[13px] font-normal text-muted [font-stretch:100%]">optional</span>
              </h3>
              <p className="mt-2 text-[17px] text-ink-2">Idle float earns. Payments never wait.</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

// research-agent's day, against its $500 per-payment cap. Three payments land; the fourth is stopped at the cap.
const PAYMENTS = [
  { amount: 120, vendor: "Nimbus LLM", ok: true },
  { amount: 260, vendor: "Atlas Data", ok: true },
  { amount: 85, vendor: "Quarry Search", ok: true },
  { amount: 640, vendor: "Atlas Data", ok: false },
];
const CAP = 500;
const MAX = 800;

function CapTrack() {
  const spent = PAYMENTS.filter((p) => p.ok).reduce((s, p) => s + p.amount, 0);
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-mono text-[15px] text-ink">research-agent</p>
        <p className="text-[14px] text-ink-2">
          Today <span className="font-mono text-ink num">{usdWhole(spent)}</span> of <span className="font-mono num">$2,500</span>
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/[0.08]" role="img" aria-label={`${usdWhole(spent)} of $2,500 daily budget used`}>
        <div className="h-full rounded-full bg-accent" style={{ width: `${(spent / 2500) * 100}%` }} />
      </div>

      <div
        className="mt-8 flex flex-1 flex-col"
        role="img"
        aria-label="Four payments against a $500 per-payment cap. Three pass. The $640 payment is blocked at the cap."
      >
        <div className="relative flex min-h-[240px] flex-1 flex-col justify-evenly gap-3 pt-7">
          <div className="absolute inset-y-0 w-0 border-l-2 border-dashed border-signal" style={{ left: `${(CAP / MAX) * 100}%` }}>
            <span className="absolute left-2 top-0 whitespace-nowrap text-[13px] font-medium text-signal-ink">Cap $500</span>
          </div>
          {PAYMENTS.map((p, k) => {
            const end = Math.min(p.amount, p.ok ? p.amount : CAP) / MAX;
            return (
              <div key={k} className="relative flex h-10 items-center">
                <div
                  className={cn("flex h-10 items-center justify-end rounded-lg pr-2.5", p.ok ? "bg-accent/15" : "bg-signal/20")}
                  style={{ width: `${end * 100}%`, minWidth: "88px" }}
                >
                  <span className={cn("font-mono text-[14px] num", p.ok ? "text-ink" : "text-signal-ink")}>${p.amount}</span>
                </div>
                {!p.ok && (
                  <span className="ml-3 whitespace-nowrap rounded-md bg-signal px-2 py-1 text-[13px] font-medium text-night">
                    Blocked<span className="hidden sm:inline">, over cap</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between border-t border-ink/15 pt-2 font-mono text-[13px] text-muted">
          <span>$0</span>
          <span>$400</span>
          <span>$800</span>
        </div>
      </div>
    </div>
  );
}

// The rest of research-agent's mandate, as the dashboard shows it.
function RuleRow() {
  const [killed, setKilled] = useState(false);
  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-6 border-t border-ink/10 sm:grid-cols-4">
      {[
        ["Vendors", "3 allowed"],
        ["Hours", "Any time"],
        ["Approval", "Above $350"],
      ].map(([k, v]) => (
        <div key={k} className="py-3">
          <dt className="text-[13px] text-muted">{k}</dt>
          <dd className="mt-0.5 text-[15px] text-ink">{v}</dd>
        </div>
      ))}
      <div className="py-3">
        <dt id="kill-label" className="text-[13px] text-muted">
          Kill switch
        </dt>
        <dd className="mt-1">
          <button
            type="button"
            role="switch"
            aria-checked={killed}
            aria-labelledby="kill-label"
            onClick={() => setKilled((k) => !k)}
            className="group -my-2 inline-flex h-11 items-center gap-2 rounded-lg text-[14px] text-ink"
          >
            <span className={cn("relative h-5 w-9 rounded-full transition-colors duration-150", killed ? "bg-signal" : "bg-ink/20")}>
              <span
                className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full bg-paper-2 shadow-lift transition-transform duration-150 ease-out",
                  killed ? "translate-x-[18px]" : "translate-x-0.5",
                )}
              />
            </span>
            {killed ? "On, all payments stop" : "Off"}
          </button>
        </dd>
      </div>
    </dl>
  );
}

function SweepControl() {
  const [buffer, setBuffer] = useState(10);
  const float = 250000;
  const est = float * (1 - buffer / 100) * 0.04;
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] items-stretch gap-5 sm:grid-cols-[104px_minmax(0,1fr)] sm:gap-6">
      <SweepTank buffer={buffer / 100} fill className="min-h-[208px]" />
      <div className="flex min-w-0 flex-col">
        <p className="text-[14px] text-ink-2">
          Float <span className="font-mono text-ink num">{usdWhole(float)}</span>
        </p>
        <div className="mt-4 flex items-baseline justify-between gap-3">
          <label htmlFor="sweep-buffer" className="inline-flex items-center gap-2 text-[15px] text-ink-2">
            <span className="h-3 w-3 rounded-[4px] bg-signal" aria-hidden />
            Cash buffer
          </label>
          <output htmlFor="sweep-buffer" className="font-mono text-2xl text-ink num">
            {buffer}%
          </output>
        </div>
        <input
          id="sweep-buffer"
          type="range"
          min={5}
          max={50}
          value={buffer}
          onChange={(e) => setBuffer(Number(e.target.value))}
          className="mt-1 h-11 w-full cursor-pointer accent-signal"
        />
        <dl className="mt-1 grid grid-cols-2 gap-4">
          <div>
            <dt className="inline-flex items-center gap-1.5 text-[13px] text-muted">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-accent" aria-hidden />
              In yield
            </dt>
            <dd className="font-mono text-[15px] text-ink num">{usdWhole(float * (1 - buffer / 100))}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Est. yield a year</dt>
            <dd className="font-mono text-[15px] text-accent-ink num">{usdWhole(est)}</dd>
          </div>
        </dl>
        <p className="mt-auto pt-3 text-[13px] text-muted">Illustrative only. Rates vary and are not guaranteed.</p>
      </div>
    </div>
  );
}
