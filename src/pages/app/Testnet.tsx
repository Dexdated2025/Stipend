import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { PageHeader, Panel } from "@/components/app/Shared";
import { useSimulator } from "@/components/app/Simulator";
import { WalletButton } from "@/components/web3/WalletButton";
import { SignatureBadge } from "@/components/web3/SignMandateButton";
import { Button, LinkButton } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { CountUp } from "@/components/motion/primitives";
import { useDemo } from "@/lib/demo/store";
import { CHAIN, FAUCETS, USDC_ADDRESS, explorerAddress, explorerTx, vendorAddress } from "@/lib/web3/config";
import { useSettlePref, useTestnetWallet } from "@/lib/web3/hooks";
import { mandateFingerprint } from "@/lib/web3/mandateSignature";
import { cn, formatDateTime, shortHex, usd } from "@/lib/utils";

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-lg text-[15px] font-medium text-accent-ink hover:underline">
      {children}
      <ArrowUpRight className="h-4 w-4" aria-hidden />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default function Testnet() {
  const { state } = useDemo();
  const { openSimulator } = useSimulator();
  const w = useTestnetWallet();
  const [settle, setSettle] = useSettlePref();

  const signed = state.agents.filter((a) => a.ownerSignature && a.ownerSignature.fingerprint === mandateFingerprint(a.mandate));
  const onchain = useMemo(() => state.payments.filter((p) => p.settlement), [state.payments]);
  const confirmed = onchain.filter((p) => p.settlement?.status === "confirmed");

  const steps: Array<{ label: string; done: boolean; action: ReactNode }> = [
    { label: "Connect a wallet", done: w.isConnected, action: <div className="w-full sm:w-56"><WalletButton compact /></div> },
    { label: "Switch to Base Sepolia", done: w.onChain, action: w.isConnected ? <div className="w-full sm:w-56"><WalletButton compact /></div> : null },
    { label: "Get test ETH for gas", done: (w.ethBalance ?? 0) > 0, action: <External href={FAUCETS.eth}>Open the faucet</External> },
    { label: "Get test USDC", done: (w.usdcBalance ?? 0) > 0, action: <External href={FAUCETS.usdc}>Open Circle’s faucet</External> },
    {
      label: "Sign a mandate",
      done: signed.length > 0,
      action: (
        <LinkButton to="/app/mandates" viewTransition variant="halo" size="sm">
          Go to mandates
        </LinkButton>
      ),
    },
    {
      label: "Settle a payment",
      done: confirmed.length > 0,
      action: (
        <Button variant="halo" size="sm" onClick={() => openSimulator()} disabled={!w.onChain}>
          Simulate and settle
        </Button>
      ),
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const next = steps.findIndex((s) => !s.done);

  return (
    <div>
      <PageHeader
        title="Testnet"
        lead={`The real part of the demo: signatures and test USDC on Base Sepolia, chain ${CHAIN.id}. ${doneCount} of 6 steps done.`}
      />

      <ol className="border-t border-ink/20">
        {steps.map((s, k) => (
          <li
            key={s.label}
            className={cn(
              "grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-ink/10 py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_7rem_minmax(0,16rem)]",
              k === next && "bg-paper-2",
            )}
          >
            <span
              className={cn(
                "ml-1 flex h-8 w-8 items-center justify-center rounded-[10px] border font-mono text-[14px] num",
                s.done ? "border-accent bg-accent text-paper-2" : k === next ? "border-ink text-ink" : "border-ink/20 text-muted",
              )}
              aria-hidden
            >
              {s.done ? <Check className="h-4 w-4" /> : k + 1}
            </span>
            <span className={cn("text-[17px]", s.done ? "text-ink-2" : "font-medium text-ink")}>
              <span className="sr-only">Step {k + 1}: </span>
              {s.label}
            </span>
            <span className={cn("col-start-2 text-[14px] sm:col-start-auto", s.done ? "text-accent-ink" : "text-muted")}>{s.done ? "Done" : k === next ? "Next" : "To do"}</span>
            <span className="col-start-2 sm:col-start-auto sm:justify-self-end">{!s.done && s.action}</span>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-7" title="Wallet" meta={w.address ? shortHex(w.address, 10, 8) : "Not connected"}>
          <dl className="grid grid-cols-2 gap-6 border-t border-ink/10 pt-5">
            <div>
              <dt className="text-[14px] text-muted">Test ETH</dt>
              <dd className="mt-1 font-mono text-[28px] leading-tight text-ink num">
                {w.ethBalance === undefined ? <span className="text-[15px] text-muted [font-family:var(--font-sans)]">Connect a wallet</span> : <CountUp value={w.ethBalance} format={(n) => n.toFixed(4)} />}
              </dd>
            </div>
            <div>
              <dt className="text-[14px] text-muted">Test USDC</dt>
              <dd className="mt-1 font-mono text-[28px] leading-tight text-ink num">
                {w.usdcBalance === undefined ? <span className="text-[15px] text-muted [font-family:var(--font-sans)]">Connect a wallet</span> : <CountUp value={w.usdcBalance} format={(n) => n.toFixed(2)} />}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex items-center justify-between gap-4 border-y border-ink/10 py-4">
            <div>
              <p className="text-[15px] font-medium text-ink">Settle approved payments on-chain</p>
              <p className="text-[14px] text-muted">The simulator sends real test USDC to the vendor.</p>
            </div>
            <Toggle checked={settle} onChange={setSettle} label="Settle approved payments on Base Sepolia" />
          </div>

          <dl className="mt-2 text-[14px]">
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 py-2.5">
              <dt className="text-muted">USDC contract</dt>
              <dd>
                <a href={explorerAddress(USDC_ADDRESS)} target="_blank" rel="noreferrer" className="font-mono text-accent-ink hover:underline">
                  {shortHex(USDC_ADDRESS, 8, 6)}
                  <span className="sr-only"> on BaseScan (opens in a new tab)</span>
                </a>
              </dd>
            </div>
            {w.address && (
              <div className="flex items-center justify-between gap-3 border-b border-ink/10 py-2.5">
                <dt className="text-muted">Your address</dt>
                <dd>
                  <a href={explorerAddress(w.address)} target="_blank" rel="noreferrer" className="font-mono text-accent-ink hover:underline">
                    {shortHex(w.address, 8, 6)}
                    <span className="sr-only"> on BaseScan (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            )}
          </dl>
          <p className="mt-4 text-[13px] text-muted">Testnet only. Test tokens have no value and never touch mainnet funds.</p>
        </Panel>

        <Panel className="lg:col-span-5" title="Signed mandates" meta={`${signed.length} of ${state.agents.length} signed with EIP-712`}>
          <ul className="border-t border-ink/10">
            {state.agents.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 border-b border-ink/10 py-3">
                <Link to={`/app/agents/${a.id}`} viewTransition className="truncate font-mono text-[14px] text-ink hover:text-accent-ink">
                  {a.name}
                </Link>
                <SignatureBadge agent={a} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="mt-6" title="On-chain settlements" meta={`${confirmed.length} confirmed on Base Sepolia`}>
        {onchain.length === 0 ? (
          <p className="border-t border-ink/10 py-10 text-center text-[15px] text-ink-2">{settle ? "Settlement is on. Run an approved payment in the simulator." : "Turn settlement on, then run an approved payment in the simulator."}</p>
        ) : (
          <>
            <div className="hidden grid-cols-[9rem_minmax(0,1fr)_7rem_8rem_minmax(0,1fr)] gap-x-6 border-b border-ink/20 pb-3 text-[14px] text-muted md:grid" aria-hidden="true">
              <span>Time</span>
              <span>Agent</span>
              <span className="text-right">Amount</span>
              <span>To</span>
              <span>Status</span>
            </div>
            <ul>
              {onchain.map((p) => {
                const s = p.settlement!;
                return (
                  <li
                    key={p.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-b border-ink/10 py-3.5 md:grid-cols-[9rem_minmax(0,1fr)_7rem_8rem_minmax(0,1fr)] md:items-center"
                  >
                    <span className="order-3 font-mono text-[13px] text-muted num md:order-none">{formatDateTime(p.createdAt)}</span>
                    <span className="order-1 font-mono text-[14px] text-ink md:order-none">{state.agents.find((a) => a.id === p.agentId)?.name}</span>
                    <span className="order-2 text-right font-mono text-[15px] text-ink num md:order-none">{usd(p.amount)}</span>
                    <span className="order-4 font-mono text-[13px] text-muted md:order-none">{shortHex(s.to ?? vendorAddress(p.vendorId), 6, 4)}</span>
                    <span className="order-5 col-span-2 text-[14px] md:order-none md:col-span-1">
                      {s.hash ? (
                        <a href={explorerTx(s.hash)} target="_blank" rel="noreferrer" className={cn("inline-flex items-center gap-1 hover:underline", s.status === "failed" ? "text-signal-ink" : "text-accent-ink")}>
                          {s.status === "confirmed" ? "Confirmed" : s.status === "failed" ? "Failed" : "Pending"}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ) : (
                        <span className={s.status === "failed" ? "text-signal-ink" : "text-muted"}>{s.status === "failed" ? s.error : "Waiting for the wallet"}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Panel>
    </div>
  );
}
