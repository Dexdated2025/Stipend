import { LogoMark } from "@/components/ui/Logo";
import { cn, shortHex } from "@/lib/utils";

export interface PassportData {
  name: string;
  id: string;
  owner: string;
  wallet: string;
  attestation: string;
  network: string;
  issued: string;
  status: "active" | "paused" | "killed";
  /** Wallet that signed the mandate (EIP-712), when signed and verified. */
  signer?: string;
}

const statusTone = {
  active: "text-ok-ink",
  paused: "text-muted",
  killed: "text-bad-ink",
};
const statusLabel = { active: "Active", paused: "Paused", killed: "Killed" };

/** An agent's Passport: who the agent is, who it answers to, and the proof. A document, not a hologram. */
export function PassportCard({ data, className }: { data: PassportData; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-ink/10 bg-paper-2 shadow-lift", className)}>
      <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <div className="min-w-0">
            <p className="text-[13px] text-muted">Agent passport</p>
            <p className="truncate font-mono text-[15px] font-medium text-ink">{data.name}</p>
          </div>
        </div>
        <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium", statusTone[data.status])}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
          {statusLabel[data.status]}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-5">
        {[
          ["Agent ID", data.id],
          ["Owner", data.owner],
          ["Wallet", shortHex(data.wallet, 8, 6)],
          ["Network", data.network],
        ].map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[13px] text-muted">{k}</dt>
            <dd className="mt-0.5 truncate font-mono text-[14px] text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="flex items-end justify-between gap-4 border-t border-dashed border-ink/15 px-5 py-4">
        <div className="min-w-0">
          <p className="text-[13px] text-muted">Attestation</p>
          <p className="mt-0.5 truncate font-mono text-[13px] text-accent-ink">{shortHex(data.attestation, 14, 10)}</p>
        </div>
        <div className="shrink-0 text-right text-[13px]">
          {data.signer && <p className="text-accent-ink">Signed by {shortHex(data.signer, 6, 4)}</p>}
          <p className="text-muted">{data.issued}</p>
        </div>
      </div>
    </div>
  );
}
