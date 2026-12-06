import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Figure, PageHeader, Panel } from "@/components/app/Shared";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { SweepTank } from "@/components/visuals/SweepTank";
import { useDemo } from "@/lib/demo/store";
import { cn, formatDateTime, usd, usdWhole } from "@/lib/utils";

const MOVE: Record<string, { label: string; mark: string }> = {
  to_yield: { label: "To yield", mark: "bg-accent" },
  to_buffer: { label: "To buffer", mark: "bg-ink" },
  deposit: { label: "Deposit", mark: "border border-ink" },
};

export default function Treasury() {
  const { state, setBufferTarget, rebalance, addFunds } = useDemo();
  const { toast } = useToast();
  const t = state.treasury;
  const total = t.cash + t.inYield;
  const [target, setTarget] = useState(Math.round(t.bufferTarget * 100));

  useEffect(() => setTarget(Math.round(t.bufferTarget * 100)), [t.bufferTarget]);

  const projectedCash = total * (target / 100);
  const projectedYield = total - projectedCash;
  const estAnnual = projectedYield * t.indicativeApy;
  const currentAnnual = t.inYield * t.indicativeApy;
  const cashPct = (t.cash / total) * 100;
  const changed = target !== Math.round(cashPct);

  return (
    <div>
      <PageHeader
        title="Treasury"
        lead="Idle float earns in a tokenized T-bill fund. Payments settle from the cash buffer, so none of them wait."
        actions={
          <Button
            variant="halo"
            onClick={() => {
              addFunds(25000);
              toast({ title: "Added $25,000 test USDC", description: "Split at your buffer target." });
            }}
          >
            <Plus className="h-4 w-4" aria-hidden /> Add test funds
          </Button>
        }
      />

      <Panel>
        <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-6 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[140px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <SweepTank buffer={target / 100} fill className="row-span-2 min-h-[320px] lg:row-span-1" />

          <div className="min-w-0">
            <h2 className="text-title text-ink">Now</h2>
            <dl className="mt-5 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-6">
              <div className="sm:col-span-2">
                <Figure label="Float" value={total} size="lg" />
              </div>
              <Figure
                label={
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-[3px] bg-ink" aria-hidden /> Cash buffer
                  </span>
                }
                value={t.cash}
                format={usdWhole}
                note={`${cashPct.toFixed(1)}% of float`}
              />
              <Figure
                label={
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-[3px] bg-accent" aria-hidden /> In yield
                  </span>
                }
                value={t.inYield}
                format={usdWhole}
                note="T-bill fund"
              />
              <Figure label="Est. yield a year" value={currentAnnual} format={usdWhole} tone="accent" note={`At ${(t.indicativeApy * 100).toFixed(0)}% indicative APY`} />
            </dl>
          </div>

          <div className="col-span-2 min-w-0 border-t border-ink/10 pt-8 sm:col-span-1 sm:col-start-2 lg:col-start-auto lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <h2 className="text-title text-ink">Buffer target</h2>
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <label htmlFor="buffer" className="text-[15px] text-ink-2">
                Kept as instant cash
              </label>
              <output htmlFor="buffer" className="font-mono text-[28px] text-ink num">
                {target}%
              </output>
            </div>
            <input
              id="buffer"
              type="range"
              min={5}
              max={50}
              step={1}
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="mt-1 h-11 w-full cursor-pointer accent-ink"
            />
            <p className="mt-3 border-t border-ink/10 pt-4 text-[14px] font-medium text-ink">After rebalancing to {target}%</p>
            <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Figure label="Cash" value={projectedCash} format={usdWhole} />
              <Figure label="In yield" value={projectedYield} format={usdWhole} />
              <Figure label="Yield a year" value={estAnnual} format={usdWhole} tone="accent" />
            </dl>
            <p className="mt-4 text-[13px] text-muted">Illustrative only. Rates vary and are not guaranteed.</p>
            <Button
              variant="solid"
              size="lg"
              className="mt-6 w-full"
              disabled={!changed}
              onClick={() => {
                setBufferTarget(target / 100);
                rebalance();
                toast({ title: "Treasury rebalanced", description: `Cash buffer set to ${target}% of float.` });
              }}
            >
              <RefreshCw className="h-4 w-4" aria-hidden /> Rebalance to {target}%
            </Button>
          </div>
        </div>
      </Panel>

      <Panel className="mt-6" title="Sweeps" meta="Every move between the buffer and the fund">
        <div className="hidden grid-cols-[9rem_8rem_8rem_minmax(0,1fr)] gap-x-6 border-b border-ink/20 pb-3 text-[14px] text-muted md:grid" aria-hidden="true">
          <span>Time</span>
          <span>Movement</span>
          <span className="text-right">Amount</span>
          <span>Note</span>
        </div>
        <ul>
          {t.sweeps.map((s) => (
            <li
              key={s.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-b border-ink/10 py-3.5 md:grid-cols-[9rem_8rem_8rem_minmax(0,1fr)] md:items-center"
            >
              <span className="order-4 col-span-2 font-mono text-[13px] text-muted num md:order-none md:col-span-1">{formatDateTime(s.at)}</span>
              <span className="order-1 inline-flex items-center gap-2 whitespace-nowrap text-[15px] text-ink md:order-none">
                <span className={cn("h-2.5 w-2.5 rounded-[3px]", MOVE[s.direction].mark)} aria-hidden />
                {MOVE[s.direction].label}
              </span>
              <span className="order-2 text-right font-mono text-[15px] text-ink num md:order-none">{usd(s.amount)}</span>
              <span className="order-3 col-span-2 text-[14px] text-ink-2 md:order-none md:col-span-1">{s.note}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
