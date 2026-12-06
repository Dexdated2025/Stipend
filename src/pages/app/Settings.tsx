import { useState, type ReactNode } from "react";
import { Eye, EyeOff, Plus, RefreshCw, Send, Trash2 } from "lucide-react";
import { CopyButton, PageHeader } from "@/components/app/Shared";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useConfirm } from "@/components/ui/useConfirm";
import { useDemo } from "@/lib/demo/store";
import type { Member } from "@/lib/demo/types";
import { cn, formatDate } from "@/lib/utils";

const ROLES: Member["role"][] = ["Admin", "Approver", "Viewer"];

/** One setting: its name and what it does on the left, the controls on the right. */
function Row({ id, title, hint, children }: { id: string; title: string; hint: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid grid-cols-1 gap-x-12 gap-y-5 border-b border-ink/10 py-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div>
        <h2 id={id} className="text-title text-ink">
          {title}
        </h2>
        <p className="mt-1.5 text-[15px] text-ink-2">{hint}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const iconButton = "inline-flex h-9 w-9 items-center justify-center rounded-md text-muted hover:bg-ink/[0.06] hover:text-ink";

export default function Settings() {
  const { state, setOrgName, setWebhookUrl, createApiKey, regenerateApiKey, revokeApiKey, addMember, removeMember } = useDemo();
  const { toast } = useToast();
  const [orgName, setOrgNameDraft] = useState(state.org.name);
  const [webhook, setWebhook] = useState(state.org.webhookUrl);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [invite, setInvite] = useState({ name: "", email: "", role: "Viewer" as Member["role"] });
  const [confirm, confirmDialog] = useConfirm();

  const webhookValid = webhook === "" || /^https:\/\/[^\s]+\.[^\s]+/.test(webhook);
  const inviteValid = invite.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invite.email);

  return (
    <div>
      <PageHeader title="Settings" lead={`${state.org.name}: ${state.org.apiKeys.length} API keys, ${state.org.team.length} people.`} />

      <div className="border-t border-ink/20">
        <Row id="org-title" title="Organisation" hint="The owner named on every agent's Passport.">
          <form
            className="flex max-w-xl flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!orgName.trim() || orgName.trim() === state.org.name) return;
              setOrgName(orgName.trim());
              toast({ title: "Organisation updated" });
            }}
          >
            <label htmlFor="org-name" className="sr-only">
              Organisation name
            </label>
            <input id="org-name" className="field" value={orgName} onChange={(e) => setOrgNameDraft(e.target.value)} />
            <Button type="submit" variant="halo" className="h-11" disabled={!orgName.trim() || orgName.trim() === state.org.name}>
              Save
            </Button>
          </form>
        </Row>

        <Row id="keys-title" title="API keys" hint="Test-mode keys for the SDK and MCP server.">
          <ul className="border-t border-ink/10">
            {state.org.apiKeys.map((k) => (
              <li key={k.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-ink/10 py-3 md:grid-cols-[10rem_minmax(0,1fr)_auto]">
                <div>
                  <p className="text-[15px] text-ink">{k.label}</p>
                  <p className="text-[13px] text-muted">Created {formatDate(k.createdAt)}</p>
                </div>
                <code className="order-last col-span-2 min-w-0 truncate rounded-lg bg-ink/[0.05] px-3 py-2 font-mono text-[13px] text-ink-2 md:order-none md:col-span-1">
                  {revealed[k.id] ? k.key : `${k.key.slice(0, 12)}${"•".repeat(16)}`}
                </code>
                <div className="flex items-center">
                  <button type="button" onClick={() => setRevealed((r) => ({ ...r, [k.id]: !r[k.id] }))} className={iconButton} aria-label={revealed[k.id] ? `Hide ${k.label}` : `Reveal ${k.label}`}>
                    {revealed[k.id] ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                  </button>
                  <CopyButton value={k.key} label={`Copy ${k.label}`} />
                  <button
                    type="button"
                    onClick={async () => {
                      if (await confirm({ title: `Regenerate "${k.label}"?`, description: "The old key stops working immediately.", confirmLabel: "Regenerate key" })) {
                        regenerateApiKey(k.id);
                        toast({ title: "Key regenerated", tone: "info" });
                      }
                    }}
                    className={iconButton}
                    aria-label={`Regenerate ${k.label}`}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (await confirm({ title: `Revoke "${k.label}"?`, description: "Anything using this key loses access at once.", confirmLabel: "Revoke key", tone: "danger" })) {
                        revokeApiKey(k.id);
                        toast({ title: "Key revoked", tone: "warning" });
                      }
                    }}
                    className={cn(iconButton, "hover:text-bad-ink")}
                    aria-label={`Revoke ${k.label}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
            {!state.org.apiKeys.length && <li className="border-b border-ink/10 py-6 text-[15px] text-muted">No keys. Create one to connect the SDK.</li>}
          </ul>
          <Button
            variant="halo"
            className="mt-4"
            onClick={() => {
              createApiKey(`Key ${state.org.apiKeys.length + 1}`);
              toast({ title: "API key created" });
            }}
          >
            <Plus className="h-4 w-4" aria-hidden /> New key
          </Button>
        </Row>

        <Row id="hook-title" title="Webhook" hint="Where every payment decision is posted, as it happens.">
          <form
            className="flex max-w-2xl flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!webhookValid || webhook === state.org.webhookUrl) return;
              setWebhookUrl(webhook);
              toast({ title: "Webhook saved" });
            }}
          >
            <label htmlFor="webhook" className="sr-only">
              Webhook URL
            </label>
            <input id="webhook" className="field font-mono" value={webhook} placeholder="https://" onChange={(e) => setWebhook(e.target.value)} />
            <Button type="submit" variant="halo" className="h-11" disabled={!webhookValid || webhook === state.org.webhookUrl}>
              Save
            </Button>
          </form>
          {!webhookValid && <p className="mt-1.5 text-[13px] text-signal-ink">Use a full https:// address.</p>}
          <Button
            variant="ghost"
            className="mt-3"
            disabled={!state.org.webhookUrl}
            onClick={() => toast({ title: "Simulated test event", description: "Demo mode sends nothing. A live account posts payment.approved here.", tone: "info" })}
          >
            <Send className="h-4 w-4" aria-hidden /> Simulate a test event
          </Button>
        </Row>

        <Row id="team-title" title="Team" hint="Approvers can release held payments. Viewers can only look.">
          <ul className="border-t border-ink/10">
            {state.org.team.map((m) => (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto_2.25rem] items-center gap-x-4 border-b border-ink/10 py-3">
                <div className="min-w-0">
                  <p className="text-[15px] text-ink">{m.name}</p>
                  <p className="truncate text-[13px] text-muted">{m.email}</p>
                </div>
                <span className={cn("text-[14px]", m.role === "Approver" ? "text-accent-ink" : m.role === "Owner" ? "font-medium text-ink" : "text-ink-2")}>{m.role}</span>
                {m.role !== "Owner" ? (
                  <button
                    type="button"
                    onClick={() => {
                      removeMember(m.id);
                      toast({ title: `${m.name} removed`, tone: "info" });
                    }}
                    className={cn(iconButton, "hover:text-bad-ink")}
                    aria-label={`Remove ${m.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
          <form
            className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_9rem_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!inviteValid) return;
              addMember({ name: invite.name.trim(), email: invite.email.trim(), role: invite.role });
              toast({ title: `${invite.name.trim()} added to the team`, description: "Demo mode: no email is sent.", tone: "info" });
              setInvite({ name: "", email: "", role: "Viewer" });
            }}
          >
            <label className="sr-only" htmlFor="invite-name">
              Name
            </label>
            <input id="invite-name" className="field" placeholder="Their name" value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} />
            <label className="sr-only" htmlFor="invite-email">
              Email
            </label>
            <input id="invite-email" className="field" placeholder="name@company.com" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} />
            <label className="sr-only" htmlFor="invite-role">
              Role
            </label>
            <select id="invite-role" className="field" value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as Member["role"] })}>
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <Button type="submit" variant="halo" className="h-11" disabled={!inviteValid}>
              <Plus className="h-4 w-4" aria-hidden /> Add
            </Button>
          </form>
        </Row>
      </div>
      {confirmDialog}
    </div>
  );
}
