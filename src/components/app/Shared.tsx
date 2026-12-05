import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CountUp } from "@/components/motion/primitives";
import { Activity, Ban, Check, CircleCheck, Copy, Hourglass, Settings, ShieldCheck, Wallet, CircleX } from "lucide-react";
import { PaymentBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { ActivityItem } from "@/lib/demo/selectors";
import type { Agent, Payment, Vendor } from "@/lib/demo/types";
import { cn, copyText, formatDateTime, shortHex, timeAgo, usd } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[30px] leading-tight tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  format,
  sub,
  accent,
  hero,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  sub?: string;
  accent?: "blue" | "orange";
  /** The single most important number on the screen. Set in tangerine. */
  hero?: boolean;
}) {
  return (
    <div className={cn("rounded-xl border bg-paper-2 p-4", hero ? "border-signal/50" : "border-ink/10")}>
      <p className="flex items-center gap-2 text-[13px] text-ink-2">
        {accent && <span aria-hidden className={cn("h-2 w-2 rounded-[3px]", accent === "blue" ? "bg-accent" : "bg-signal")} />}
        {label}
      </p>
      <CountUp value={value} format={format} className={cn("mt-2 block font-mono text-[26px] leading-none", hero ? "text-signal-ink" : "text-ink")} />
      {sub && <p className="mt-2 truncate text-[13px] text-muted">{sub}</p>}
    </div>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (await copyText(value)) {
          setDone(true);
          window.setTimeout(() => setDone(false), 1400);
        }
      }}
      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-ink/[0.06] hover:text-ink"
      aria-label={label}
      title={label}
    >
      {done ? <Check className="h-3.5 w-3.5 text-ok-ink" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
    </button>
  );
}

export function BudgetBar({ used, limit, label }: { used: number; limit: number; label?: string }) {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <div className="min-w-[150px]">
      <div className="flex justify-between gap-2 font-mono text-[12px]">
        <span className="text-ink">{label ?? usd(used)}</span>
        <span className="text-muted">{usd(limit)}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/10" role="img" aria-label={`${Math.round(pct)}% of ${usd(limit)} used`}>
        <motion.div
          className={cn("h-full origin-left rounded-full", pct > 85 ? "bg-signal" : "bg-accent")}
          initial={false}
          animate={{ scaleX: pct / 100 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <p className="text-[15px] font-medium text-ink">{title}</p>
      {body && <p className="mt-1 text-sm text-ink-2">{body}</p>}
    </div>
  );
}

interface PaymentsTableProps {
  payments: Payment[];
  agents: Agent[];
  vendors: Vendor[];
  onResolve?: (id: string, decision: "approve" | "reject") => void;
  hideAgent?: boolean;
}

export function PaymentsTable({ payments, agents, vendors, onResolve, hideAgent }: PaymentsTableProps) {
  const { toast } = useToast();
  const agentName = new Map(agents.map((a) => [a.id, a]));
  const vendorName = new Map(vendors.map((v) => [v.id, v.name]));

  if (!payments.length) return <EmptyState title="No payments match" body="Try a different filter or simulate a payment." />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-ink/10 text-left text-[13px] text-muted">
            <th className="px-4 py-3 font-normal">Time</th>
            {!hideAgent && <th className="px-4 py-3 font-normal">Agent</th>}
            <th className="px-4 py-3 font-normal">Vendor</th>
            <th className="px-4 py-3 text-right font-normal">Amount</th>
            <th className="px-4 py-3 font-normal">Status</th>
            <th className="px-4 py-3 font-normal">Reason</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
          {payments.map((p) => {
            const agent = agentName.get(p.agentId);
            return (
              <motion.tr
                key={p.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="border-b border-ink/[0.07] last:border-0 hover:bg-ink/[0.03]"
              >
                <td className="whitespace-nowrap px-4 py-3 text-[13px] text-muted">{formatDateTime(p.createdAt)}</td>
                {!hideAgent && (
                  <td className="whitespace-nowrap px-4 py-3">
                    {agent ? (
                      <Link to={`/app/agents/${agent.id}`} className="font-mono text-[13px] text-ink hover:text-accent-ink">
                        {agent.name}
                      </Link>
                    ) : (
                      <span className="text-muted">Unknown</span>
                    )}
                  </td>
                )}
                <td className="px-4 py-3 text-ink-2">{vendorName.get(p.vendorId) ?? p.vendorId}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums text-ink">{usd(p.amount)}</td>
                <td className="px-4 py-3">
                  <PaymentBadge status={p.status} />
                </td>
                <td className="px-4 py-3">
                  {p.status === "pending" && onResolve ? (
                    <div className="flex items-center gap-2">
                      <span className="hidden text-[13px] text-muted xl:inline">{p.reason}</span>
                      <button
                        onClick={() => {
                          onResolve(p.id, "approve");
                          toast({ title: "Payment approved", description: `${usd(p.amount)} paid from the cash buffer` });
                        }}
                        className="inline-flex h-8 items-center rounded-md bg-accent px-3 text-[13px] font-medium text-paper-2 hover:bg-accent/90"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          onResolve(p.id, "reject");
                          toast({ title: "Payment rejected", tone: "info" });
                        }}
                        className="inline-flex h-8 items-center rounded-md border border-ink/20 px-3 text-[13px] text-ink-2 hover:bg-ink/[0.05] hover:text-ink"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className={cn("text-[13px]", p.status === "blocked" ? "text-signal-ink" : "text-muted")}>{p.reason}</span>
                      {p.settlement?.status === "confirmed" && p.settlement.hash ? (
                        <a
                          href={`https://sepolia.basescan.org/tx/${p.settlement.hash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="whitespace-nowrap rounded-md border border-accent/50 px-1.5 py-0.5 text-[12px] text-accent-ink hover:bg-accent/10"
                          aria-label="View the settlement on BaseScan (opens in a new tab)"
                        >
                          On-chain
                        </a>
                      ) : p.txHash ? (
                        <span className="hidden font-mono text-[12px] text-muted 2xl:inline" title={p.txHash}>
                          {shortHex(p.txHash)}
                        </span>
                      ) : null}
                    </div>
                  )}
                </td>
              </motion.tr>
            );
          })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

export function ActivityFeed({ items, agents, vendors }: { items: ActivityItem[]; agents: Agent[]; vendors: Vendor[] }) {
  const agentName = new Map(agents.map((a) => [a.id, a.name]));
  const vendorName = new Map(vendors.map((v) => [v.id, v.name]));

  if (!items.length) return <EmptyState title="No activity yet" />;

  return (
    <ul className="divide-y divide-ink/[0.07]">
      {items.map((item) => {
        if (item.kind === "payment") {
          const p = item.payment;
          const icon =
            p.status === "approved" ? (
              <CircleCheck className="h-4 w-4 text-ok-ink" aria-hidden />
            ) : p.status === "blocked" ? (
              <Ban className="h-4 w-4 text-signal-ink" aria-hidden />
            ) : p.status === "pending" ? (
              <Hourglass className="h-4 w-4 text-accent-ink" aria-hidden />
            ) : (
              <CircleX className="h-4 w-4 text-muted" aria-hidden />
            );
          return (
            <li key={`p-${p.id}`} className="flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5">{icon}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] text-ink">
                  <span className="font-mono text-[13px]">{agentName.get(p.agentId) ?? "agent"}</span>
                  <span className="text-ink-2"> paid {vendorName.get(p.vendorId) ?? p.vendorId}</span>
                </p>
                <p className={cn("truncate text-[13px]", p.status === "blocked" ? "text-signal-ink" : "text-muted")}>{p.reason}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-[14px] tabular-nums text-ink">{usd(p.amount)}</p>
                <p className="text-[12px] text-muted">{timeAgo(p.createdAt)}</p>
              </div>
            </li>
          );
        }
        const e = item.entry;
        const icon = e.action.includes("Mandate") ? (
          <ShieldCheck className="h-4 w-4 text-accent-ink" aria-hidden />
        ) : e.action.includes("Kill") ? (
          <Ban className="h-4 w-4 text-bad-ink" aria-hidden />
        ) : e.action.includes("Treasury") ? (
          <Wallet className="h-4 w-4 text-accent-ink" aria-hidden />
        ) : e.action.includes("API") || e.action.includes("Webhook") || e.action.includes("Team") ? (
          <Settings className="h-4 w-4 text-muted" aria-hidden />
        ) : (
          <Activity className="h-4 w-4 text-muted" aria-hidden />
        );
        return (
          <li key={`a-${e.id}`} className="flex items-start gap-3 px-4 py-3">
            <span className="mt-0.5">{icon}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] text-ink">{e.action}</p>
              <p className="truncate text-[13px] text-muted">
                {e.detail}
                {e.actor === "you" ? ", by you" : e.actor === "system" ? ", by the system" : ""}
              </p>
            </div>
            <span className="shrink-0 text-[12px] text-muted">{timeAgo(e.at)}</span>
          </li>
        );
      })}
    </ul>
  );
}
