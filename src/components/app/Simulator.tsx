import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Check, CircleDashed, Hourglass, LoaderCircle, Play, RotateCcw, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { CheckStrip, cellsFrom } from "@/components/ui/CheckStrip";
import { Button } from "@/components/ui/Button";
import { useDemo } from "@/lib/demo/store";
import { describeHours } from "@/lib/demo/mandate";
import type { Check as CheckT, Evaluation, Payment } from "@/lib/demo/types";
import { cn, shortHex, usd } from "@/lib/utils";
import { Toggle } from "@/components/ui/Toggle";
import { useSettlePref, useTestnetWallet } from "@/lib/web3/hooks";
import { useSettlePayment } from "@/lib/web3/settle";
import { explorerTx } from "@/lib/web3/config";
import type { Settlement } from "@/lib/demo/types";

interface SimulatorApi {
  openSimulator: (agentId?: string) => void;
}
const SimulatorContext = createContext<SimulatorApi | null>(null);

export function useSimulator(): SimulatorApi {
  const ctx = useContext(SimulatorContext);
  if (!ctx) throw new Error("useSimulator must be used inside <SimulatorProvider>");
  return ctx;
}

export function SimulatorProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [agentId, setAgentId] = useState<string | undefined>();
  const [session, setSession] = useState(0);

  const openSimulator = useCallback((id?: string) => {
    setAgentId(id);
    setSession((s) => s + 1);
    setOpen(true);
  }, []);

  return (
    <SimulatorContext.Provider value={{ openSimulator }}>
      {children}
      <SimulatorModal key={session} open={open} onClose={() => setOpen(false)} initialAgentId={agentId} />
    </SimulatorContext.Provider>
  );
}

const STEP_MS = 160;

function SimulatorModal({ open, onClose, initialAgentId }: { open: boolean; onClose: () => void; initialAgentId?: string }) {
  const { state, simulatePayment } = useDemo();
  const wallet = useTestnetWallet();
  const [settlePref, setSettlePref] = useSettlePref();
  const { settle } = useSettlePayment();
  const settleOn = settlePref && wallet.onChain;
  const navigate = useNavigate();
  const defaultAgent = initialAgentId ?? state.agents.find((a) => a.status === "active")?.id ?? state.agents[0]?.id ?? "";

  const [agentId, setAgentId] = useState(defaultAgent);
  const agent = state.agents.find((a) => a.id === agentId);
  const [vendorId, setVendorId] = useState(agent?.mandate.allowedVendors[0] ?? state.vendors[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [hour, setHour] = useState<"now" | number>("now");
  const [result, setResult] = useState<{ evaluation: Evaluation; payment: Payment } | null>(null);
  const [revealed, setRevealed] = useState(0);

  // When the agent changes, default to one of its allowed vendors.
  useEffect(() => {
    if (agent && !result) setVendorId((v) => (agent.mandate.allowedVendors.includes(v) ? v : agent.mandate.allowedVendors[0] ?? v));
  }, [agentId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reveal checks one by one.
  useEffect(() => {
    if (!result) return;
    if (revealed >= result.evaluation.checks.length) return;
    const id = window.setTimeout(() => setRevealed((r) => r + 1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [result, revealed]);

  const presets = useMemo(() => {
    if (!agent) return [];
    const m = agent.mandate;
    const vendor = state.vendors.find((v) => v.id === vendorId);
    const typical = vendor ? (vendor.typical[0] + vendor.typical[1]) / 4 : m.approvalAbove / 2;
    return [
      ...(wallet.onChain ? [{ label: "Testnet", value: 1 }] : []),
      { label: "Within limits", value: Math.max(1, Math.min(typical, m.approvalAbove * 0.6)) },
      { label: "Needs approval", value: (m.approvalAbove + m.perTxCap) / 2 },
      { label: "Over cap", value: m.perTxCap * 1.25 },
    ].map((p) => ({ ...p, value: Math.round(p.value * 100) / 100 }));
  }, [agent, vendorId, state.vendors, wallet.onChain]);

  const amountNum = Number(amount);
  const canRun = agent && vendorId && amountNum > 0 && amountNum < 10_000_000;
  const done = result !== null && revealed >= result.evaluation.checks.length;

  const run = () => {
    if (!canRun) return;
    const at = new Date();
    if (hour !== "now") at.setHours(hour);
    const r = simulatePayment({ agentId, vendorId, amount: amountNum, at });
    if (r) {
      setRevealed(0);
      setResult(r);
      // Real settlement on Base Sepolia. Starts after the check animation so the wallet prompt follows the verdict.
      if (settleOn && r.evaluation.status === "approved") {
        const delay = r.evaluation.checks.length * STEP_MS + 300;
        window.setTimeout(() => void settle(r.payment.id, vendorId, amountNum), delay);
      }
    }
  };

  const reset = () => {
    setResult(null);
    setRevealed(0);
  };

  const footer = result ? (
    <>
      <Button variant="ghost" onClick={() => { onClose(); navigate("/app/payments"); }} disabled={!done}>
        View in ledger
      </Button>
      <Button variant="ghost" onClick={() => { onClose(); navigate(`/app/mandates?agent=${agentId}`); }} disabled={!done}>
        Edit mandate
      </Button>
      <Button variant="halo" onClick={reset} disabled={!done}>
        <RotateCcw className="h-4 w-4" aria-hidden /> Run another
      </Button>
    </>
  ) : (
    <>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button variant="primary" onClick={run} disabled={!canRun}>
        <Play className="h-4 w-4" aria-hidden /> Run payment
      </Button>
    </>
  );

  const vendorTiles = state.vendors;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={result ? "Payment checked" : "Simulate a payment"}
      description={result ? undefined : "Runs a request through the agent's live mandate, then records it."}
      footer={footer}
      size="lg"
    >
      {!result ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sim-agent">
                Agent
              </label>
              <select id="sim-agent" className="field font-mono" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
                {state.agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                    {a.status !== "active" ? ` (${a.status})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="sim-hour">
                Request time
              </label>
              <select id="sim-hour" className="field" value={String(hour)} onChange={(e) => setHour(e.target.value === "now" ? "now" : Number(e.target.value))}>
                <option value="now">Now</option>
                {Array.from({ length: 24 }, (_, h) => (
                  <option key={h} value={h}>
                    Today at {String(h).padStart(2, "0")}:00
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="label">Vendor</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {vendorTiles.map((v) => {
                const on = v.id === vendorId;
                const allowed = agent?.mandate.allowedVendors.includes(v.id) ?? true;
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setVendorId(v.id)}
                    className={cn(
                      "flex min-h-[56px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors duration-150",
                      on ? "border-accent bg-accent/10" : "border-ink/15 hover:border-ink/35 hover:bg-ink/[0.03]",
                    )}
                  >
                    <span className="text-[14px] font-medium leading-tight text-ink">{v.name}</span>
                    <span className={cn("text-[12px] leading-tight", allowed ? "text-muted" : "text-signal-ink")}>{allowed ? v.category : "Not on the list"}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label className="label" htmlFor="sim-amount">
              Amount in USDC
            </label>
            <input
              id="sim-amount"
              className="field font-mono text-[17px]"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && run()}
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-muted">Try</span>
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setAmount(String(p.value))}
                  className="h-10 rounded-lg border border-ink/15 px-3 text-[14px] text-ink-2 transition-colors duration-150 hover:border-ink/35 hover:text-ink"
                >
                  {p.label}, {usd(p.value)}
                </button>
              ))}
            </div>
          </div>

          {wallet.onChain && (
            <div className="flex items-center justify-between gap-3 border-y border-ink/10 py-3">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-ink">Settle on Base Sepolia</p>
                <p className="truncate text-[13px] text-muted">
                  Test USDC from {shortHex(wallet.address ?? "", 6, 4)}, balance {wallet.usdcBalance?.toFixed(2) ?? "unknown"}
                </p>
              </div>
              <Toggle checked={settlePref} onChange={setSettlePref} label="Settle approved payments on Base Sepolia" />
            </div>
          )}

          {agent && (
            <div>
              <p className="text-[14px] text-muted">
                Mandate for <span className="font-mono text-ink">{agent.name}</span>
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-6 border-t border-ink/10 sm:grid-cols-3">
                {(
                  [
                    ["Daily budget", usd(agent.mandate.dailyLimit), true],
                    ["30-day budget", usd(agent.mandate.monthlyLimit), true],
                    ["Per-payment cap", usd(agent.mandate.perTxCap), true],
                    ["Approval above", usd(agent.mandate.approvalAbove), true],
                    ["Hours", describeHours(agent.mandate), false],
                    ["Status", agent.status === "active" ? "Active" : agent.status === "paused" ? "Paused" : "Killed", false],
                  ] as const
                ).map(([k, v, mono]) => (
                  <div key={k} className="border-b border-ink/10 py-2.5">
                    <dt className="text-[13px] text-muted">{k}</dt>
                    <dd className={cn("text-[15px] text-ink", mono && "font-mono num")}>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      ) : (
        <SimulationResult
          result={result}
          revealed={revealed}
          done={done}
          agentName={agent?.name ?? ""}
          vendorName={state.vendors.find((v) => v.id === vendorId)?.name ?? ""}
        />
      )}
    </Modal>
  );
}

function SimulationResult({
  result,
  revealed,
  done,
  agentName,
  vendorName,
}: {
  result: { evaluation: Evaluation; payment: Payment };
  revealed: number;
  done: boolean;
  agentName: string;
  vendorName: string;
}) {
  const { evaluation, payment } = result;
  const { state } = useDemo();
  const liveSettlement = state.payments.find((p) => p.id === payment.id)?.settlement;
  const title = evaluation.status === "approved" ? "Approved" : evaluation.status === "pending" ? "Waiting for a human" : "Blocked";

  return (
    <div>
      <p className="text-[15px] text-ink-2">
        <span className="font-mono text-ink">{agentName}</span> pays {vendorName} <span className="font-mono text-ink num">{usd(payment.amount)}</span>
      </p>

      <div className="mt-4 rounded-2xl border border-ink/10 bg-paper p-5" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p
            className={cn(
              "font-display text-[26px] font-[560] leading-none tracking-[-0.02em] [font-stretch:112%]",
              !done ? "text-muted" : evaluation.status === "approved" ? "text-ink" : evaluation.status === "pending" ? "text-accent-ink" : "text-signal-ink",
            )}
          >
            {done ? title : "Checking"}
          </p>
          <CheckStrip
            size="lg"
            cells={cellsFrom(evaluation.checks.slice(0, revealed))}
            label={done ? `${evaluation.checks.filter((c) => c.outcome === "pass").length} of 8 checks passed. ${evaluation.reason}` : "Checking"}
          />
        </div>
        <p className="mt-2 min-h-[1.5em] text-[15px] text-ink-2">{done ? evaluation.reason : " "}</p>

        <ol className="mt-4 border-t border-ink/10">
          {evaluation.checks.map((c, i) => (
            <CheckRow key={c.rule} check={c} state={i < revealed ? "shown" : i === revealed ? "running" : "waiting"} />
          ))}
        </ol>

        <div className="mt-4 flex flex-col gap-1 border-t border-dashed border-ink/15 pt-4 text-[13px]">
          {done && liveSettlement ? (
            <SettlementLine s={liveSettlement} />
          ) : done && payment.txHash ? (
            <span className="text-muted">
              Paid from the cash buffer without waiting. Logged to the Passport, demo tx <span className="font-mono text-ink-2">{shortHex(payment.txHash, 10, 8)}</span>
            </span>
          ) : done && evaluation.status === "pending" ? (
            <span className="text-muted">Held in the Payments ledger. An approver can release or reject it.</span>
          ) : done ? (
            <span className="text-muted">Nothing moved. Logged to the Passport.</span>
          ) : (
            <span className="text-muted">Running the mandate</span>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckRow({ check, state }: { check: CheckT; state: "shown" | "running" | "waiting" }) {
  const shown = state === "shown";
  const fail = shown && check.outcome === "fail";
  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 border-b border-ink/10 py-2 last:border-0 sm:grid-cols-[1.25rem_minmax(0,9.5rem)_minmax(0,1fr)]">
      <span className="flex h-5 w-5 items-center justify-center">
        {state === "running" ? (
          <LoaderCircle className="h-4 w-4 animate-spin text-accent-ink" aria-hidden />
        ) : !shown ? (
          <CircleDashed className="h-4 w-4 text-ink/25" aria-hidden />
        ) : check.outcome === "pass" ? (
          <Check className="h-4 w-4 text-accent-ink" aria-hidden />
        ) : check.outcome === "fail" ? (
          <X className="h-4 w-4 text-signal-ink" aria-hidden />
        ) : (
          <Hourglass className="h-4 w-4 text-accent-ink" aria-hidden />
        )}
      </span>
      <span className={cn("text-[14px] font-medium", shown || state === "running" ? "text-ink" : "text-muted")}>{check.label}</span>
      <span className={cn("col-start-2 min-w-0 text-[13px] sm:col-start-auto sm:truncate", shown ? (fail ? "text-signal-ink" : "text-ink-2") : "text-transparent")}>{check.detail}</span>
    </li>
  );
}

function SettlementLine({ s }: { s: Settlement }) {
  const label =
    s.status === "awaiting_wallet"
      ? "Confirm the test USDC transfer in your wallet"
      : s.status === "pending"
        ? "Sent to Base Sepolia, waiting for a block"
        : s.status === "confirmed"
          ? `Settled on Base Sepolia in block ${s.blockNumber}`
          : s.error ?? "Settlement failed";
  return (
    <div className={cn("mt-2 flex flex-wrap items-center gap-2 text-[13px]", s.status === "failed" ? "text-signal-ink" : "text-ink-2")}>
      {(s.status === "awaiting_wallet" || s.status === "pending") && <LoaderCircle className="h-3.5 w-3.5 animate-spin text-accent-ink" aria-hidden />}
      {s.status === "confirmed" && <Check className="h-3.5 w-3.5 text-accent-ink" aria-hidden />}
      <span>{label}</span>
      {s.hash && (
        <a href={explorerTx(s.hash)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-accent-ink hover:underline">
          {shortHex(s.hash, 8, 6)} <ArrowUpRight className="h-3 w-3" aria-hidden />
        </a>
      )}
    </div>
  );
}
