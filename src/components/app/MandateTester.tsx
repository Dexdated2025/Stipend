import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Check, CircleDashed, Hourglass, X } from "lucide-react";
import { evaluatePayment } from "@/lib/demo/mandate";
import { CHECK_LABELS, CheckStrip, cellsFrom } from "@/components/ui/CheckStrip";
import type { Agent, CheckOutcome, Mandate, Payment, Treasury, Vendor } from "@/lib/demo/types";
import { cn, usd } from "@/lib/utils";

const OUTCOME_ICON: Record<CheckOutcome, typeof Check> = { pass: Check, hold: Hourglass, fail: X };

/**
 * The landing's console as a tool: runs a payment through a draft mandate, live, without
 * recording it. Same engine, same strip, same order of checks.
 */
export function MandateTester({
  agent,
  draft,
  vendors,
  payments,
  treasury,
  invalid,
}: {
  agent: Agent;
  draft: Mandate;
  vendors: Vendor[];
  payments: Payment[];
  treasury: Pick<Treasury, "cash" | "inYield">;
  /** The draft has errors, so there is nothing sensible to test yet. */
  invalid?: boolean;
}) {
  const reduce = useReducedMotion();
  const [vendorId, setVendorId] = useState(draft.allowedVendors[0] ?? vendors[0]?.id ?? "");
  const max = Math.max(50, Math.ceil((Number.isFinite(draft.perTxCap) ? draft.perTxCap : 500) * 1.6));
  const [amount, setAmount] = useState(() => Math.round(Math.min(draft.approvalAbove || 100, max) * 0.5));
  const [shown, setShown] = useState(8);

  useEffect(() => {
    setVendorId(draft.allowedVendors[0] ?? vendors[0]?.id ?? "");
  }, [agent.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const vendor = vendors.find((v) => v.id === vendorId) ?? vendors[0];
  const result = useMemo(
    () => (invalid || !vendor ? null : evaluatePayment({ agent: { ...agent, mandate: draft }, vendor, amount, at: new Date() }, payments, treasury)),
    [agent, draft, vendor, amount, payments, treasury, invalid],
  );
  const key = `${agent.id}:${vendorId}:${amount}:${JSON.stringify(draft)}`;

  // Each change replays the checks in order, one every 55ms, so the strip reads as the engine running.
  useEffect(() => {
    if (reduce) return setShown(8);
    setShown(0);
    let k = 0;
    const id = window.setInterval(() => {
      k += 1;
      setShown(k);
      if (k >= 8) window.clearInterval(id);
    }, 55);
    return () => window.clearInterval(id);
  }, [key, reduce]);

  const presets = [
    { label: "Within limits", value: Math.max(1, Math.round(Math.min(draft.approvalAbove, draft.perTxCap) * 0.4)) },
    { label: "Needs approval", value: Math.round((draft.approvalAbove + draft.perTxCap) / 2) },
    { label: "Over cap", value: Math.round(draft.perTxCap * 1.25) },
  ].filter((p) => Number.isFinite(p.value) && p.value > 0);

  const visible = result ? result.checks.slice(0, shown) : [];
  const done = !!result && shown >= result.checks.length;
  const title = !result ? "" : result.status === "approved" ? "Approved" : result.status === "pending" ? "Waiting for a human" : "Blocked";

  return (
    <section aria-labelledby="tester-title" className="night rounded-3xl p-6 sm:p-7">
      <h3 id="tester-title" className="text-title text-ink">
        Try the draft
      </h3>
      <p className="mt-1 text-[15px] text-ink-2">Runs the rules on the left. Nobody gets paid.</p>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="tester-vendor" className="label text-ink-2">
            Vendor
          </label>
          <select id="tester-vendor" className="field" value={vendorId} onChange={(e) => setVendorId(e.target.value)}>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
                {draft.allowedVendors.includes(v.id) ? "" : ", not on the list"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="tester-amount" className="text-sm font-medium text-ink-2">
              Amount
            </label>
            <output htmlFor="tester-amount" className="font-mono text-xl text-ink num">
              {usd(amount)}
            </output>
          </div>
          <input
            id="tester-amount"
            type="range"
            min={1}
            max={max}
            step={1}
            value={Math.min(amount, max)}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="h-11 w-full cursor-pointer accent-signal"
          />
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setAmount(p.value)}
                className="h-10 rounded-lg border border-ink/15 px-3 text-[14px] text-ink-2 transition-colors duration-150 hover:border-ink/35 hover:text-ink"
              >
                {p.label}, {usd(p.value)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-paper-2 p-5" aria-live="polite">
        {!result ? (
          <p className="text-[15px] text-ink-2">Fix the highlighted fields to test this mandate.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p
                className={cn(
                  "font-display text-[24px] font-[560] leading-none tracking-[-0.02em] [font-stretch:112%]",
                  !done ? "text-muted" : result.status === "approved" ? "text-ink" : result.status === "pending" ? "text-accent-ink" : "text-signal-ink",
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
            <p className="mt-2 min-h-[1.5em] text-[14px] text-ink-2">{done ? result.reason : " "}</p>
            <ol className="mt-4 grid grid-cols-1 gap-y-1.5 border-t border-ink/10 pt-4 sm:grid-cols-2 sm:gap-x-4">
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
                        (c?.outcome === "pass" || c?.outcome === "hold") && "text-accent-ink",
                        c?.outcome === "fail" && "text-signal-ink",
                      )}
                    />
                    <span className={c ? "text-ink" : "text-muted"}>{label}</span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
