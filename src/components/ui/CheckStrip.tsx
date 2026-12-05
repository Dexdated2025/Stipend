import { cn } from "@/lib/utils";
import type { CheckOutcome } from "@/lib/demo/types";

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
