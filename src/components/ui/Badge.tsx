import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
