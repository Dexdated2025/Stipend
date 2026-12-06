import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/app/Shared";
import { MandateFields, validateMandate, type MandateErrors } from "@/components/app/MandateFields";
import { MandateTester } from "@/components/app/MandateTester";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useConfirm } from "@/components/ui/useConfirm";
import { useDemo } from "@/lib/demo/store";
import { SignMandateButton, SignatureBadge } from "@/components/web3/SignMandateButton";
import { describeHours } from "@/lib/demo/mandate";
import type { Mandate } from "@/lib/demo/types";
import { cn, usdWhole } from "@/lib/utils";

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
  const live = useMemo(() => (draft ? validateMandate(draft) : {}), [draft]);

  if (!agent || !draft) return null;

  const select = async (id: string) => {
    if (id === agent.id) return;
    if (
      dirty &&
      !(await confirm({
        title: "Discard unsaved changes?",
        description: `Your edits to ${agent.name}’s mandate are not saved.`,
        confirmLabel: "Discard changes",
        tone: "danger",
      }))
    )
      return;
    setParams({ agent: id });
  };

  const save = () => {
    const e = validateMandate(draft);
    setErrors(e);
    if (Object.keys(e).length) return;
    updateMandate(agent.id, draft);
    toast({ title: "Mandate saved", description: `${agent.name} enforces the new rules from the next payment. Logged to its Passport.` });
  };

  return (
    <div>
      <PageHeader title="Mandates" lead="One mandate per agent, eight checks per payment. Change a rule, try it, then save and sign." />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Agents" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-ink/10 lg:p-0">
            {state.agents.map((a) => {
              const on = a.id === agent.id;
              return (
                <li key={a.id} className="shrink-0 lg:border-b lg:border-ink/10">
                  <button
                    type="button"
                    onClick={() => select(a.id)}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "w-full rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 lg:my-1 lg:border-transparent",
                      on ? "border-ink/15 bg-paper-2 lg:border-ink/10" : "border-ink/10 hover:bg-ink/[0.04] lg:border-transparent",
                    )}
                  >
                    <span className={cn("block whitespace-nowrap font-mono text-[14px]", on ? "font-medium text-ink" : "text-ink-2")}>{a.name}</span>
                    <span className="block whitespace-nowrap text-[13px] text-muted">
                      {usdWhole(a.mandate.dailyLimit)} a day, {describeHours(a.mandate).toLowerCase()}
                      {a.status !== "active" && <span className={a.status === "killed" ? "text-bad-ink" : ""}>, {a.status}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <section aria-labelledby="mandate-title" className="min-w-0">
          <div className="flex flex-col gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h2 id="mandate-title" className="break-all font-mono text-[24px] font-medium tracking-[-0.03em] text-ink [font-stretch:100%]">
                {agent.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <SignatureBadge agent={agent} />
                <Link to={`/app/agents/${agent.id}`} viewTransition className="inline-flex h-9 items-center text-[14px] font-medium text-accent-ink hover:underline">
                  Open its Passport
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {dirty && <span className="w-full text-[14px] text-signal-ink sm:w-auto">Unsaved changes</span>}
              <Button
                variant="ghost"
                disabled={!dirty}
                onClick={() => {
                  setDraft(agent.mandate);
                  setErrors({});
                }}
              >
                Discard
              </Button>
              <SignMandateButton agent={agent} disabled={dirty} />
              <Button variant="solid" disabled={!dirty} onClick={save}>
                Save mandate
              </Button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] xl:gap-10">
            <MandateFields value={draft} onChange={setDraft} vendors={state.vendors} errors={errors} />
            <div className="xl:sticky xl:top-24 xl:self-start">
              <MandateTester
                agent={agent}
                draft={draft}
                vendors={state.vendors}
                payments={state.payments}
                treasury={state.treasury}
                invalid={Object.keys(live).length > 0}
              />
            </div>
          </div>
        </section>
      </div>
      {confirmDialog}
    </div>
  );
}
