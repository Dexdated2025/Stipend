import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Save } from "lucide-react";
import { PageHeader } from "@/components/app/Shared";
import { MandateFields, validateMandate, type MandateErrors } from "@/components/app/MandateFields";
import { AgentBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useConfirm } from "@/components/ui/useConfirm";
import { useDemo } from "@/lib/demo/store";
import { SignMandateButton, SignatureBadge } from "@/components/web3/SignMandateButton";
import { describeHours } from "@/lib/demo/mandate";
import type { Mandate } from "@/lib/demo/types";
import { cn, usd } from "@/lib/utils";

const same = (a: Mandate, b: Mandate) =>
  a.dailyLimit === b.dailyLimit &&
  a.monthlyLimit === b.monthlyLimit &&
  a.perTxCap === b.perTxCap &&
  a.approvalAbove === b.approvalAbove &&
  a.hoursStart === b.hoursStart &&
  a.hoursEnd === b.hoursEnd &&
  a.allowedVendors.slice().sort().join() === b.allowedVendors.slice().sort().join();

export default function Mandates() {
  const { state, updateMandate } = useDemo();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("agent") ?? state.agents[0]?.id;
  const agent = state.agents.find((a) => a.id === selectedId) ?? state.agents[0];

  const [draft, setDraft] = useState<Mandate | null>(agent?.mandate ?? null);
  const [errors, setErrors] = useState<MandateErrors>({});
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    setDraft(agent?.mandate ?? null);
    setErrors({});
  }, [agent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => (agent && draft ? !same(agent.mandate, draft) : false), [agent, draft]);

  if (!agent || !draft) return null;

  const select = async (id: string) => {
    if (id === agent.id) return;
    if (dirty && !(await confirm({ title: "Discard unsaved changes?", description: `Your edits to ${agent.name}'s mandate are not saved.`, confirmLabel: "Discard changes", tone: "danger" }))) return;
    setParams({ agent: id });
  };

  const save = () => {
    const e = validateMandate(draft);
    setErrors(e);
    if (Object.keys(e).length) return;
    updateMandate(agent.id, draft);
    toast({ title: "Mandate saved", description: `${agent.name} is now enforcing the new rules. Logged to Passport.` });
  };

  return (
    <div className="animate-fade-up">
      <PageHeader title="Mandates" description={`${state.agents.length} agents, eight checks on every payment`} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="card h-max overflow-hidden">
          <p className="border-b border-ink/10 px-4 py-3 text-[13px] text-muted">Agents</p>
          <ul>
            {state.agents.map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => select(a.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 border-l-2 px-4 py-3 text-left transition-colors duration-150",
                    a.id === agent.id ? "border-accent bg-ink/[0.06]" : "border-transparent hover:bg-ink/[0.03]",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-[14px] text-ink">{a.name}</span>
                    <span className="block text-[13px] text-muted">
                      {usd(a.mandate.dailyLimit)} a day, {describeHours(a.mandate).toLowerCase()}
                    </span>
                  </span>
                  <AgentBadge status={a.status} />
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-[17px] font-medium text-ink [font-stretch:100%]">{agent.name}</h2>
                <SignatureBadge agent={agent} />
              </div>
              <Link to={`/app/agents/${agent.id}`} className="mt-1 inline-flex h-7 items-center gap-1 text-[13px] text-accent-ink hover:underline">
                View Passport <ArrowUpRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {dirty && <span className="w-full text-[13px] text-signal-ink sm:w-auto">Unsaved changes</span>}
              <Button variant="ghost" disabled={!dirty} onClick={() => { setDraft(agent.mandate); setErrors({}); }}>
                Discard
              </Button>
              <SignMandateButton agent={agent} disabled={dirty} />
              <Button variant="primary" disabled={!dirty} onClick={save}>
                <Save className="h-4 w-4" aria-hidden /> Save mandate
              </Button>
            </div>
          </div>
          <div className="p-5">
            <MandateFields value={draft} onChange={setDraft} vendors={state.vendors} errors={errors} />
          </div>
        </section>
      </div>
      {confirmDialog}
    </div>
  );
}
