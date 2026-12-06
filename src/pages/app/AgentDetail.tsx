import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useParams } from "react-router-dom";
import { Pencil, Play, RotateCcw } from "lucide-react";
import { PassportCard } from "@/components/visuals/PassportCard";
import { SignatureBadge, useMandateSignatureState } from "@/components/web3/SignMandateButton";
import { AuditTrail, PageHeader, Panel, PaymentLedger } from "@/components/app/Shared";
import { KillModal } from "@/components/app/KillModal";
import { useSimulator } from "@/components/app/Simulator";
import { Button, LinkButton } from "@/components/ui/Button";
import { CHECK_LABELS } from "@/components/ui/CheckStrip";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useDemo } from "@/lib/demo/store";
import { RULE_ORDER, activityFeed, agentSpend } from "@/lib/demo/selectors";
import { describeHours } from "@/lib/demo/mandate";
import type { Agent, Payment } from "@/lib/demo/types";
import { cn, copyText, formatDate, usd, usdWhole } from "@/lib/utils";

export default function AgentDetail() {
  const { agentId } = useParams();
  const { state, resolvePending, setAgentStatus } = useDemo();
  const { openSimulator } = useSimulator();
  const { toast } = useToast();
  const agent = state.agents.find((a) => a.id === agentId);
  const sigState = useMandateSignatureState(agent);
  const spend = useMemo(() => (agent ? agentSpend(state, agent.id) : { today: 0, last30: 0 }), [state, agent]);
  const payments = useMemo(
    () => state.payments.filter((p) => p.agentId === agentId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [state.payments, agentId],
  );
  const audit = useMemo(() => activityFeed({ ...state, payments: [] }, 20, agentId), [state, agentId]);
  const [confirmReinstate, setConfirmReinstate] = useState(false);
  const [killing, setKilling] = useState(false);

  if (!agent) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-page text-ink">Agent not found</h1>
        <p className="mt-3 text-lead text-ink-2">It may have been removed when the demo was reset.</p>
        <LinkButton to="/app/agents" variant="solid" size="lg" className="mt-8">
          See all agents
        </LinkButton>
      </div>
    );
  }

  const m = agent.mandate;
  const killed = agent.status === "killed";
  const vendorName = new Map(state.vendors.map((v) => [v.id, v.name]));
  const heldNow = payments.filter((p) => p.status === "pending").length;
  const blocked30 = payments.filter((p) => p.status === "blocked" && Date.now() - new Date(p.createdAt).getTime() < 30 * 864e5).length;

  return (
    <div>
      <PageHeader
        mono
        title={agent.name}
        back={{ to: "/app/agents", label: "All agents" }}
        lead={`${agent.framework} agent of ${state.org.name}, issued ${formatDate(agent.createdAt)}.`}
        actions={
          <>
            {killed && (
              <Button variant="halo" onClick={() => setConfirmReinstate(true)}>
                <RotateCcw className="h-4 w-4" aria-hidden /> Reinstate
              </Button>
            )}
            <LinkButton to={`/app/mandates?agent=${agent.id}`} viewTransition variant="halo">
              <Pencil className="h-4 w-4" aria-hidden /> Edit mandate
            </LinkButton>
            <Button variant="solid" onClick={() => openSimulator(agent.id)}>
              <Play className="h-4 w-4" aria-hidden /> Simulate for this agent
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Panel className="flex flex-col lg:col-span-7" title="Guardrails" meta="Its latest payments against the mandate">
          <CapTrack agent={agent} spentToday={spend.today} payments={payments.slice(0, 5)} />
          <dl className="mt-8 grid grid-cols-2 gap-x-6 border-t border-ink/10 sm:grid-cols-4">
            <div className="py-3">
              <dt className="text-[13px] text-muted">30 days</dt>
              <dd className="mt-0.5 font-mono text-[15px] text-ink num">{usdWhole(spend.last30)}</dd>
              <dd className="text-[13px] text-muted">of {usdWhole(m.monthlyLimit)}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[13px] text-muted">Held now</dt>
              <dd className={cn("mt-0.5 font-mono text-[15px] num", heldNow ? "text-accent-ink" : "text-ink")}>{heldNow}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[13px] text-muted">Blocked, 30 days</dt>
              <dd className={cn("mt-0.5 font-mono text-[15px] num", blocked30 ? "text-signal-ink" : "text-ink")}>{blocked30}</dd>
            </div>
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
                  onClick={() => (killed ? setConfirmReinstate(true) : setKilling(true))}
                  className="-my-2 inline-flex h-11 items-center gap-2 rounded-lg text-[14px] text-ink"
                >
                  <span className={cn("relative h-5 w-9 rounded-full transition-colors duration-150", killed ? "bg-signal" : "bg-ink/20")}>
                    <span
                      className={cn(
                        "absolute top-0.5 h-4 w-4 rounded-full bg-paper-2 shadow-lift transition-transform duration-150 ease-out motion-reduce:transition-none",
                        killed ? "translate-x-[18px]" : "translate-x-0.5",
                      )}
                    />
                  </span>
                  {killed ? "On, wallet frozen" : "Off"}
                </button>
              </dd>
            </div>
          </dl>
        </Panel>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <PassportCard
            data={{
              name: agent.name,
              id: agent.id,
              owner: state.org.name,
              wallet: agent.wallet,
              attestation: agent.attestation,
              network: "Base Sepolia",
              issued: `Issued ${formatDate(agent.createdAt)}`,
              status: agent.status,
              signer: sigState === "verified" ? agent.ownerSignature?.signer : undefined,
            }}
          />
          <dl className="mt-2 border-t border-ink/10 px-1">
            {(
              [
                ["Daily budget", usdWhole(m.dailyLimit)],
                ["30-day budget", usdWhole(m.monthlyLimit)],
                ["Per-payment cap", usdWhole(m.perTxCap)],
                ["Human approval above", usdWhole(m.approvalAbove)],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 border-b border-ink/10 py-2.5">
                <dt className="text-[14px] text-ink-2">{k}</dt>
                <dd className="font-mono text-[15px] text-ink num">{v}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 border-b border-ink/10 py-2.5">
              <dt className="text-[14px] text-ink-2">Hours</dt>
              <dd className="text-[15px] text-ink">{describeHours(m)}</dd>
            </div>
            <div className="border-b border-ink/10 py-2.5">
              <dt className="text-[14px] text-ink-2">Vendors</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {m.allowedVendors.map((id) => (
                  <span key={id} className="rounded-md bg-ink/[0.06] px-2 py-1 text-[13px] text-ink">
                    {vendorName.get(id) ?? id}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 py-2">
              <dt className="text-[14px] text-ink-2">Signature</dt>
              <dd className="flex min-h-8 items-center">
                <SignatureBadge agent={agent} />
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2 px-1">
            <CopyChip value={agent.wallet} label="Copy wallet address" />
            <CopyChip value={agent.attestation} label="Copy attestation" />
          </div>
        </div>
      </div>

      <Panel className="mt-6" title="Payments" meta={`${payments.length} payments, newest first`}>
        <PaymentLedger
          payments={payments}
          agents={state.agents}
          vendors={state.vendors}
          onResolve={resolvePending}
          hideAgent
          empty={{ title: "No payments yet", body: "Simulate one to see the mandate run." }}
        />
      </Panel>

      <Panel className="mt-6" title="Audit trail" meta="Every change to this agent, signed and logged to its Passport">
        <AuditTrail items={audit} />
      </Panel>

      <KillModal agent={killing ? agent : null} onClose={() => setKilling(false)} />

      <Modal
        open={confirmReinstate}
        onClose={() => setConfirmReinstate(false)}
        title={`Reinstate ${agent.name}?`}
        description="Its wallet accepts payments again, under the same mandate."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReinstate(false)}>
              Cancel
            </Button>
            <Button
              variant="solid"
              onClick={() => {
                setAgentStatus(agent.id, "active");
                toast({ title: `${agent.name} reinstated` });
                setConfirmReinstate(false);
              }}
            >
              Reinstate
            </Button>
          </>
        }
      >
        <p className="text-[15px] text-ink-2">The kill switch turns off. Every payment is checked against the mandate as before.</p>
      </Modal>
    </div>
  );
}

/**
 * The landing's Guardrails figure, live: today's spend against the daily budget, then the
 * agent's latest payments as bars against its approval line and per-payment cap.
 */
function CapTrack({ agent, spentToday, payments }: { agent: Agent; spentToday: number; payments: Payment[] }) {
  const m = agent.mandate;
  const max = Math.max(m.perTxCap * 1.6, m.approvalAbove * 1.6);
  const capX = (m.perTxCap / max) * 100;
  const apprX = (m.approvalAbove / max) * 100;
  const todayPct = Math.min(100, (spentToday / m.dailyLimit) * 100);
  const ticks = [0, max / 2, max];

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[15px] text-ink-2">Today</p>
        <p className="text-[14px] text-ink-2">
          <span className="font-mono text-ink num">{usd(spentToday)}</span> of <span className="font-mono num">{usdWhole(m.dailyLimit)}</span>
        </p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/[0.08]" role="img" aria-label={`${usd(spentToday)} of ${usdWhole(m.dailyLimit)} daily budget used`}>
        <div className={cn("h-full origin-left rounded-full", todayPct > 85 ? "bg-signal" : "bg-accent")} style={{ transform: `scaleX(${todayPct / 100})` }} />
      </div>

      {payments.length === 0 ? (
        <p className="mt-10 text-[15px] text-muted">No payments yet. Simulate one to see it land against the cap.</p>
      ) : (
        <div className="mt-8 flex flex-1 flex-col">
          {/* The track holds the bars and the two lines; the status chips get their own column, so nothing sits on a line. */}
          <div className="relative flex flex-1 flex-col">
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 right-[6.75rem] sm:right-[12.75rem]">
              <span className="absolute inset-y-0 w-0 border-l-2 border-dashed border-accent/70" style={{ left: `${apprX}%` }}>
                <span className="absolute right-2 top-0 whitespace-nowrap text-[13px] font-medium text-accent-ink">Approval {usdWhole(m.approvalAbove)}</span>
              </span>
              <span className="absolute inset-y-0 w-0 border-l-2 border-dashed border-signal" style={{ left: `${capX}%` }}>
                <span className="absolute left-2 top-0 whitespace-nowrap text-[13px] font-medium text-signal-ink">Cap {usdWhole(m.perTxCap)}</span>
              </span>
            </div>
            <ul
              className="relative flex min-h-[220px] flex-1 flex-col justify-evenly gap-3 pt-8"
              aria-label={`Latest payments against a ${usdWhole(m.perTxCap)} per-payment cap, with human approval above ${usdWhole(m.approvalAbove)}`}
            >
              {payments.map((p) => {
                const blocked = p.status === "blocked" || p.status === "rejected";
                const held = p.status === "pending";
                const end = Math.min(p.amount, max) / max;
                const rule = p.rule ? CHECK_LABELS[RULE_ORDER.indexOf(p.rule)] : undefined;
                return (
                  <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
                    <span className="relative z-[1] block h-10">
                      <span
                        className={cn(
                          "flex h-10 items-center justify-end rounded-lg pr-2.5",
                          blocked ? "bg-signal-deep" : held ? "border border-accent bg-paper-2" : "bg-accent-deep",
                        )}
                        style={{ width: `max(5.75rem, ${end * 100}%)` }}
                      >
                        <span className={cn("font-mono text-[14px] num", blocked ? "text-signal-ink" : "text-ink")}>{usd(p.amount)}</span>
                      </span>
                    </span>
                    <span>
                      {(blocked || held) && (
                        <span
                          className={cn(
                            "inline-block rounded-md px-2 py-1 text-[13px] font-medium",
                            blocked ? "bg-signal text-night" : "border border-accent text-accent-ink",
                          )}
                        >
                          {held ? "Held" : p.status === "rejected" ? "Rejected" : "Blocked"}
                          {rule && p.status === "blocked" && <span className="hidden sm:inline">, {rule.toLowerCase()}</span>}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_6rem] gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]" aria-hidden>
            <div className="flex justify-between border-t border-ink/15 pt-2 font-mono text-[13px] text-muted num">
              {ticks.map((t) => (
                <span key={t}>{usdWhole(t)}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CopyChip({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(value)) {
          setDone(true);
          window.setTimeout(() => setDone(false), 1400);
        }
      }}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-ink/15 px-3 text-[13px] text-ink-2 transition-colors duration-150 hover:border-ink/35 hover:text-ink"
    >
      {done ? <Check className="h-3.5 w-3.5 text-accent-ink" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {done ? "Copied" : label}
    </button>
  );
}
