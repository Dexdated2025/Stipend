import { cn } from "@/lib/utils";
import type { CheckOutcome, Payment } from "@/lib/demo/types";
import { RULE_ORDER } from "@/lib/demo/selectors";

/** The eight mandate checks, in the order the engine runs them. */
export const CHECK_LABELS = [
  "Agent status",
  "Vendor allowlist",
  "Per-payment cap",
  "Allowed hours",
  "Daily budget",
  "30-day budget",
  "Approval threshold",
  "Cash buffer",
] as const;

export type StripCell = CheckOutcome | "idle";

/**
 * Stipend's signature: eight small frames, one per mandate check, in the shape of the mark.
 * Passed checks fill blue, a held check is outlined blue, the check that blocks is tangerine,
 * and checks that never ran stay empty.
 */
export function CheckStrip({
  cells,
  size = "md",
  className,
  label,
}: {
  cells: StripCell[];
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Accessible summary, for example "6 of 8 checks passed, blocked at per-payment cap". */
  label?: string;
}) {
  const dim = size === "sm" ? "h-2.5 w-2.5 rounded-[3px]" : size === "lg" ? "h-4 w-4 rounded-[5px]" : "h-3 w-3 rounded-[4px]";
  const gap = size === "sm" ? "gap-1" : size === "lg" ? "gap-1.5" : "gap-[5px]";
  const summary = label ?? `${cells.filter((c) => c === "pass").length} of ${cells.length} checks passed`;
  return (
    <span role="img" aria-label={summary} className={cn("inline-flex items-center", gap, className)}>
      {cells.map((c, k) => (
        <span
          key={k}
          title={CHECK_LABELS[k]}
          className={cn(
            dim,
            "border transition-colors duration-200 ease-out",
            c === "pass" && "border-accent bg-accent",
            c === "hold" && "border-accent bg-transparent",
            c === "fail" && "border-signal bg-signal",
            c === "idle" && "border-ink/25 bg-transparent",
          )}
        />
      ))}
    </span>
  );
}

/** Turn an engine result into eight cells. */
export function cellsFrom(checks: Array<{ outcome: CheckOutcome }>, total = 8): StripCell[] {
  return Array.from({ length: total }, (_, k) => checks[k]?.outcome ?? "idle");
}

/**
 * Rebuild a stored payment's strip from its outcome and the rule that decided it.
 * Approved: all eight pass. Blocked: passes up to the rule, then fails there.
 * Pending: holds at the approval threshold. Rejected: a human said no at that step.
 */
export function cellsFromPayment(p: Pick<Payment, "status" | "rule">): StripCell[] {
  if (p.status === "approved") return Array.from({ length: 8 }, () => "pass");
  const at = RULE_ORDER.indexOf(p.rule ?? (p.status === "blocked" ? "agent_status" : "approval_threshold"));
  const stop: StripCell = p.status === "pending" ? "hold" : "fail";
  return Array.from({ length: 8 }, (_, k) => (k < at ? "pass" : k === at ? stop : "idle"));
}

/** A one-line reading of a payment's strip, for screen readers. */
export function stripLabel(p: Pick<Payment, "status" | "rule">): string {
  const cells = cellsFromPayment(p);
  const passed = cells.filter((c) => c === "pass").length;
  const at = cells.findIndex((c) => c === "fail" || c === "hold");
  if (at < 0) return "8 of 8 checks passed";
  const verb = p.status === "pending" ? "held for approval" : p.status === "rejected" ? "rejected" : "blocked";
  return `${passed} of 8 checks passed, ${verb} at ${CHECK_LABELS[at].toLowerCase()}`;
}
