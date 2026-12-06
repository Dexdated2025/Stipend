import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { OctagonX, Plus } from "lucide-react";
import { BudgetBar, CopyButton, PageHeader, PaymentChecks } from "@/components/app/Shared";
import { MandateFields, validateMandate, type MandateErrors } from "@/components/app/MandateFields";
import { KillModal } from "@/components/app/KillModal";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { useDemo } from "@/lib/demo/store";
import { agentSpend } from "@/lib/demo/selectors";
import type { Agent, Framework, Mandate } from "@/lib/demo/types";
import { cn, shortHex, timeAgo } from "@/lib/utils";

const FRAMEWORKS: Framework[] = ["LangChain", "CrewAI", "OpenAI Agents SDK", "Custom"];

const DEFAULT_MANDATE: Mandate = {
  dailyLimit: 1000,
  monthlyLimit: 15000,
  perTxCap: 250,
  approvalAbove: 150,
  allowedVendors: ["nimbus-llm"],
  hoursStart: 0,
  hoursEnd: 24,
};

const STATUS: Record<Agent["status"], { label: string; cls: string }> = {
  active: { label: "Active", cls: "text-ok-ink" },
  paused: { label: "Paused", cls: "text-muted" },
  killed: { label: "Killed", cls: "text-bad-ink" },
};

const COLS = "xl:grid-cols-[minmax(0,1.25fr)_9.5rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)_9rem]";

export default function Agents() {
  const { state, setAgentStatus } = useDemo();
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [killTarget, setKillTarget] = useState<Agent | null>(null);
  const now = useMemo(() => new Date(), [state]);
  const last = useMemo(() => {
    const m = new Map<string, (typeof state.payments)[number]>();
    for (const p of state.payments) {
      const prev = m.get(p.agentId);
      if (!prev || p.createdAt > prev.createdAt) m.set(p.agentId, p);
    }
    return m;
  }, [state.payments]);
  const active = state.agents.filter((a) => a.status === "active").length;

  return (
    <div>
      <PageHeader
        title="Agents"
        lead={`${state.agents.length} agents, ${active} active. Each has its own wallet, mandate and Passport.`}
        actions={
          <Button variant="solid" onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" aria-hidden /> New agent
          </Button>
        }
      />

      <div className={cn("hidden gap-x-6 border-b border-ink/20 pb-3 text-[14px] text-muted xl:grid", COLS)} aria-hidden="true">
        <span>Agent</span>
        <span>Wallet</span>
        <span>Today</span>
        <span>30 days</span>
        <span>Last payment</span>
        <span className="text-right">Controls</span>
      </div>
      <ul>
        {state.agents.map((a) => {
          const spend = agentSpend(state, a.id, now);
          const lp = last.get(a.id);
          return (
            <li key={a.id} className={cn("grid grid-cols-2 items-center gap-x-6 gap-y-4 border-b border-ink/10 py-5 sm:grid-cols-4 xl:gap-y-0", COLS)}>
              <div className="min-w-0 sm:col-span-3 xl:col-span-1">
                <Link to={`/app/agents/${a.id}`} viewTransition className="block truncate font-mono text-[15px] font-medium text-ink hover:text-accent-ink sm:text-[16px]">
                  {a.name}
                </Link>
                <p className="mt-0.5 text-[14px] text-muted">
                  {a.framework}, <span className={STATUS[a.status].cls}>{STATUS[a.status].label.toLowerCase()}</span>
                </p>
              </div>
              <div className="order-last col-span-2 flex items-center gap-1 font-mono text-[13px] text-muted sm:col-span-1 xl:order-none">
                {shortHex(a.wallet)}
                <CopyButton value={a.wallet} label={`Copy ${a.name} wallet address`} />
              </div>
              <div>
                <p className="mb-1 text-[13px] text-muted xl:hidden">Today</p>
                <BudgetBar used={spend.today} limit={a.mandate.dailyLimit} />
              </div>
              <div>
                <p className="mb-1 text-[13px] text-muted xl:hidden">30 days</p>
                <BudgetBar used={spend.last30} limit={a.mandate.monthlyLimit} />
              </div>
              <div className="col-span-2 min-w-0 sm:col-span-1">
                {lp ? (
                  <>
                    <PaymentChecks payment={lp} />
                    <p className="mt-1 font-mono text-[12px] text-muted num">{timeAgo(lp.createdAt)}</p>
                  </>
                ) : (
                  <span className="text-[14px] text-muted">No payments yet</span>
                )}
              </div>
              <div className="order-first col-start-2 row-start-1 flex items-center justify-end gap-3 sm:col-start-4 xl:order-none xl:col-start-auto xl:row-start-auto">
                <Toggle
                  label={`${a.status === "active" ? "Pause" : "Resume"} ${a.name}`}
                  checked={a.status === "active"}
                  disabled={a.status === "killed"}
                  onChange={(on) => {
                    setAgentStatus(a.id, on ? "active" : "paused");
                    toast({ title: on ? `${a.name} resumed` : `${a.name} paused`, tone: on ? "success" : "info" });
                  }}
                />
                {a.status === "killed" ? (
                  <span className="w-[68px] text-right text-[13px] text-muted">Frozen</span>
                ) : (
                  <Button variant="ghost" size="sm" className="hover:bg-bad/10 hover:text-bad-ink" onClick={() => setKillTarget(a)} aria-label={`Kill ${a.name}`}>
                    <OctagonX className="h-3.5 w-3.5" aria-hidden /> Kill
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {creating && <NewAgentModal onClose={() => setCreating(false)} />}

      <KillModal agent={killTarget} onClose={() => setKillTarget(null)} />
    </div>
  );
}

function NewAgentModal({ onClose }: { onClose: () => void }) {
  const { state, createAgent } = useDemo();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [framework, setFramework] = useState<Framework>("LangChain");
  const [mandate, setMandate] = useState<Mandate>(DEFAULT_MANDATE);
  const [errors, setErrors] = useState<MandateErrors & { name?: string }>({});

  const submit = () => {
    const e: MandateErrors & { name?: string } = validateMandate(mandate);
    const clean = name.trim().toLowerCase().replace(/\s+/g, "-");
    if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(clean)) e.name = "Use 2 to 40 letters, numbers or dashes";
    else if (state.agents.some((a) => a.name === clean)) e.name = "An agent with this name already exists";
    setErrors(e);
    if (Object.keys(e).length) return;
    const agent = createAgent({ name: clean, framework, mandate });
    toast({ title: `${clean} created`, description: "Smart wallet issued and Passport signed." });
    onClose();
    navigate(`/app/agents/${agent.id}`);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="New agent"
      description="Issue a smart wallet and attach a mandate."
      size="lg"
      purpose="form"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="solid" onClick={submit}>
            Create agent
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="agent-name">
              Agent name
            </label>
            <input id="agent-name" className="field font-mono" placeholder="invoice-agent" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            {errors.name && <p className="mt-1 text-[13px] text-signal-ink">{errors.name}</p>}
          </div>
          <div>
            <label className="label" htmlFor="agent-framework">
              Framework
            </label>
            <select id="agent-framework" className="field" value={framework} onChange={(e) => setFramework(e.target.value as Framework)}>
              {FRAMEWORKS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="border-t border-ink/10 pt-5">
          <p className="mb-4 text-[15px] font-medium text-ink">Mandate</p>
          <MandateFields value={mandate} onChange={setMandate} vendors={state.vendors} errors={errors} />
        </div>
      </div>
    </Modal>
  );
}
