import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { CountUp } from "@/components/motion/primitives";
import { CheckStrip, cellsFromPayment, stripLabel } from "@/components/ui/CheckStrip";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { ActivityItem } from "@/lib/demo/selectors";
import type { Agent, Payment, PaymentStatus, Vendor } from "@/lib/demo/types";
import { cn, copyText, formatDateTime, timeAgo, usd, usdWhole } from "@/lib/utils";

/** A page's title in the site's display face, one line under it, and its actions. */
export function PageHeader({
  title,
  lead,
  actions,
  back,
  mono,
}: {
  title: string;
  lead?: ReactNode;
  actions?: ReactNode;
  back?: { to: string; label: string };
  /** Identifiers (agent names) are set in the mono face, as everywhere else. */
  mono?: boolean;
}) {
  return (
    <header className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-10">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} viewTransition className="mb-4 inline-flex h-9 items-center rounded-md text-[15px] text-ink-2 hover:text-ink">
            {back.label}
          </Link>
        )}
        <h1 className={cn("text-page text-ink", mono && "break-all font-mono font-medium tracking-[-0.04em] [font-stretch:100%]")}>{title}</h1>
        {lead && <p className="mt-3 max-w-[52ch] text-lead text-ink-2">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** The site's module frame: a paper step, one hairline, generous padding. */
export function Panel({
  title,
  meta,
  action,
  children,
  className,
  id,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("rounded-3xl border border-ink/10 bg-paper-2 p-6 sm:p-8", className)}>
      {(title || action) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            {title && <h2 className="text-title text-ink">{title}</h2>}
            {meta && <p className="mt-1 text-[15px] text-ink-2">{meta}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** A labelled figure. Figures are mono, tabular, and tween when they change. */
export function Figure({
  label,
  value,
  format = usd,
  note,
  size = "md",
  tone,
}: {
  label: ReactNode;
  value: number;
  format?: (n: number) => string;
  note?: ReactNode;
  size?: "md" | "lg";
  tone?: "accent" | "signal";
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[14px] text-muted">{label}</dt>
      <dd
        className={cn(
          "mt-1 truncate font-mono num",
          size === "lg" ? "text-[24px] leading-tight tracking-[-0.02em] sm:text-[28px]" : "text-[18px] leading-snug sm:text-[20px]",
          tone === "accent" ? "text-accent-ink" : tone === "signal" ? "text-signal-ink" : "text-ink",
        )}
      >
        <CountUp value={value} format={format} />
      </dd>
      {note && <dd className="mt-0.5 text-[13px] text-muted">{note}</dd>}
    </div>
  );
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} viewTransition className="inline-flex h-10 items-center rounded-lg px-1 text-[15px] font-medium text-accent-ink hover:underline">
      {children}
    </Link>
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
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-ink/[0.06] hover:text-ink"
      aria-label={label}
      title={label}
    >
      {done ? <Check className="h-3.5 w-3.5 text-accent-ink" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
    </button>
  );
}

export function BudgetBar({ used, limit, label }: { used: number; limit: number; label?: string }) {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <div className="min-w-[140px]">
      <div className="flex justify-between gap-2 font-mono text-[13px] num">
        <span className="text-ink">{label ?? usd(used)}</span>
        <span className="text-muted">{usdWhole(limit)}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.08]" role="img" aria-label={`${Math.round(pct)}% of ${usdWhole(limit)} used`}>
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
    <div className="border-b border-ink/10 py-14 text-center">
      <p className="text-[17px] font-medium text-ink">{title}</p>
      {body && <p className="mt-1 text-[15px] text-ink-2">{body}</p>}
    </div>
  );
}

const STATUS_WORD: Record<PaymentStatus, string> = {
  approved: "Approved",
  blocked: "Blocked",
  pending: "Held",
  rejected: "Rejected",
};
const STATUS_TONE: Record<PaymentStatus, string> = {
  approved: "text-ink-2",
  blocked: "text-signal-ink",
  pending: "text-accent-ink",
  rejected: "text-muted",
};

/** The status in words beside the payment's eight checks. */
export function PaymentChecks({ payment, size = "sm" }: { payment: Pick<Payment, "status" | "rule">; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex items-center gap-3">
      <CheckStrip size={size} cells={cellsFromPayment(payment)} label={stripLabel(payment)} />
      <span className={cn("text-[14px] font-medium", STATUS_TONE[payment.status])}>{STATUS_WORD[payment.status]}</span>
    </span>
  );
}

interface LedgerProps {
  payments: Payment[];
  agents: Agent[];
  vendors: Vendor[];
  onResolve?: (id: string, decision: "approve" | "reject") => void;
  hideAgent?: boolean;
  /** "ago" shows relative time, for short recent lists. */
  time?: "date" | "ago";
  empty?: { title: string; body?: string };
}

/**
 * The payment ledger: one row per payment, its eight checks beside it, the outcome in words.
 * Below lg the row stacks into two columns, like the site's tables.
 */
export function PaymentLedger({ payments, agents, vendors, onResolve, hideAgent, time = "date", empty }: LedgerProps) {
  const { toast } = useToast();
  const agentById = new Map(agents.map((a) => [a.id, a]));
  const vendorName = new Map(vendors.map((v) => [v.id, v.name]));
  // Literal class names, so Tailwind can see them.
  const cols = hideAgent
    ? time === "ago"
      ? "lg:grid-cols-[5.5rem_minmax(0,1.1fr)_7.5rem_12rem_minmax(0,2fr)]"
      : "lg:grid-cols-[8rem_minmax(0,1.1fr)_7.5rem_12rem_minmax(0,2fr)]"
    : time === "ago"
      ? "lg:grid-cols-[5.5rem_minmax(0,1.1fr)_minmax(0,1fr)_7.5rem_12rem_minmax(0,1.9fr)]"
      : "lg:grid-cols-[8rem_minmax(0,1.1fr)_minmax(0,1fr)_7.5rem_12rem_minmax(0,1.9fr)]";

  return (
    <div>
      <div className={cn("hidden gap-x-5 border-b border-ink/20 pb-3 text-[14px] text-muted lg:grid", cols)} aria-hidden="true">
        <span>Time</span>
        {!hideAgent && <span>Agent</span>}
        <span>Vendor</span>
        <span className="text-right">Amount</span>
        <span>Checks</span>
        <span>Outcome</span>
      </div>
      {!payments.length ? (
        <EmptyState title={empty?.title ?? "No payments match"} body={empty?.body ?? "Try a different filter, or simulate a payment."} />
      ) : (
        <ul>
          <AnimatePresence initial={false}>
            {payments.map((p) => {
              const agent = agentById.get(p.agentId);
              return (
                <motion.li
                  key={p.id}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 border-b border-ink/10 py-4 lg:gap-y-0 lg:py-3.5",
                    cols,
                  )}
                >
                  <span className="order-6 col-span-2 whitespace-nowrap font-mono text-[13px] text-muted num lg:order-none lg:col-span-1">
                    {time === "ago" ? timeAgo(p.createdAt) : formatDateTime(p.createdAt)}
                  </span>
                  <span className="order-1 flex min-w-0 flex-wrap items-baseline gap-x-2 lg:contents">
                    {!hideAgent &&
                      (agent ? (
                        <Link to={`/app/agents/${agent.id}`} viewTransition className="truncate font-mono text-[14px] text-ink hover:text-accent-ink">
                          {agent.name}
                        </Link>
                      ) : (
                        <span className="text-muted">Unknown agent</span>
                      ))}
                    {!hideAgent && <span className="text-[14px] text-muted lg:hidden">to</span>}
                    <span className="truncate text-[15px] text-ink-2">{vendorName.get(p.vendorId) ?? p.vendorId}</span>
                  </span>
                  <span className="order-2 whitespace-nowrap text-right font-mono text-[15px] text-ink num lg:order-none">{usd(p.amount)}</span>
                  <span className="order-3 col-span-2 lg:order-none lg:col-span-1">
                    <PaymentChecks payment={p} />
                  </span>
                  <span className="order-5 col-span-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 lg:order-none lg:col-span-1 lg:flex-nowrap lg:justify-between">
                    {p.status === "pending" && onResolve ? (
                      <>
                        <span className="min-w-0 text-[14px] text-ink-2" title={p.reason}>
                          {/* The strip already says it is held at the approval step; the line says where the threshold sits. */}
                          {p.reason.match(/^Above \$[\d,.]+/)?.[0] ?? p.reason}
                        </span>
                        <span className="flex gap-1.5">
                          <Button
                            variant="solid"
                            size="sm"
                            onClick={() => {
                              onResolve(p.id, "approve");
                              toast({ title: "Payment approved", description: `${usd(p.amount)} paid from the cash buffer` });
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              onResolve(p.id, "reject");
                              toast({ title: "Payment rejected", tone: "info" });
                            }}
                          >
                            Reject
                          </Button>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className={cn("min-w-0 text-[14px]", p.status === "blocked" ? "text-ink-2" : "text-muted")}>{p.reason}</span>
                        {p.settlement?.status === "confirmed" && p.settlement.hash && (
                          <a
                            href={`https://sepolia.basescan.org/tx/${p.settlement.hash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1 whitespace-nowrap text-[13px] text-accent-ink hover:underline"
                            aria-label="View the settlement on BaseScan (opens in a new tab)"
                          >
                            On-chain <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        )}
                      </>
                    )}
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

/** The audit trail: what people and the system did, newest first. */
export function AuditTrail({ items }: { items: ActivityItem[] }) {
  const entries = items.filter((i): i is Extract<ActivityItem, { kind: "audit" }> => i.kind === "audit");
  if (!entries.length) return <EmptyState title="Nothing logged yet" />;
  return (
    <ol>
      {entries.map(({ entry: e }) => (
        <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-0.5 border-b border-ink/10 py-3.5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto]">
          <span className="text-[15px] font-medium text-ink">{e.action}</span>
          <span className="order-3 col-span-2 min-w-0 text-[14px] text-ink-2 sm:order-none sm:col-span-1">
            {e.detail}
            <span className="text-muted">{e.actor === "you" ? ", by you" : e.actor === "system" ? ", by the system" : ", by the agent"}</span>
          </span>
          <span className="whitespace-nowrap text-right font-mono text-[13px] text-muted num">{timeAgo(e.at)}</span>
        </li>
      ))}
    </ol>
  );
}
