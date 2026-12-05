import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { AgentStatus, PaymentStatus } from "@/lib/demo/types";

type Tone = "green" | "orange" | "blue" | "gray" | "red";

const tones: Record<Tone, string> = {
  green: "text-ok-ink",
  orange: "text-signal-ink",
  blue: "text-accent-ink",
  gray: "text-muted",
  red: "text-bad-ink",
};

/** A status in words with a small mark: no pill, no fill. Colour repeats what the words say. */
export function Badge({ tone = "gray", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium", tones[tone], className)}>{children}</span>;
}

const paymentTone: Record<PaymentStatus, Tone> = {
  approved: "green",
  blocked: "orange",
  pending: "blue",
  rejected: "gray",
};

const paymentLabel: Record<PaymentStatus, string> = {
  approved: "Approved",
  blocked: "Blocked",
  pending: "Pending approval",
  rejected: "Rejected",
};

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge tone={paymentTone[status]}>
      <span
        aria-hidden
        className={cn(
          "h-2 w-2 rounded-[3px] border border-current",
          status === "approved" || status === "blocked" ? "bg-current" : "bg-transparent",
        )}
      />
      {paymentLabel[status]}
    </Badge>
  );
}

const agentTone: Record<AgentStatus, Tone> = { active: "green", paused: "gray", killed: "red" };
const agentLabel: Record<AgentStatus, string> = { active: "Active", paused: "Paused", killed: "Killed" };

export function AgentBadge({ status }: { status: AgentStatus }) {
  return (
    <Badge tone={agentTone[status]}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {agentLabel[status]}
    </Badge>
  );
}
