import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * The float, as one column: the cash buffer (tangerine) at the bottom pays agents at once,
 * the rest (blue) sits in the T-bill fund. `buffer` is a share between 0 and 1.
 */
export function SweepTank({ buffer, className, compact, fill }: { buffer: number; className?: string; compact?: boolean; fill?: boolean }) {
  const pct = Math.max(0.03, Math.min(0.97, buffer));
  return (
    <div
      className={cn("relative overflow-hidden rounded-2xl border border-ink/15 bg-accent", fill ? "h-full" : compact ? "h-56" : "h-72", className)}
      role="img"
      aria-label={`${Math.round(buffer * 100)}% cash buffer, ${Math.round((1 - buffer) * 100)}% in yield`}
    >
      <motion.div
        className="absolute inset-x-0 bottom-0 border-t-2 border-paper-2 bg-signal"
        initial={false}
        animate={{ height: `${pct * 100}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 22 }}
      />
    </div>
  );
}
