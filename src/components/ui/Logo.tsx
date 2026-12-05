import { cn } from "@/lib/utils";

/** Stipend mark: a frame (the mandate) holding a dot (the agent). Flat, two brand colours, no effects. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-7 w-7 shrink-0", className)} aria-hidden="true">
      <rect x="2.5" y="2.5" width="27" height="27" rx="8" fill="none" className="stroke-accent" strokeWidth="3" />
      <rect x="9" y="9" width="14" height="14" rx="4" className="fill-accent/20" />
      <circle cx="16" cy="16" r="4.5" className="fill-signal" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[19px] font-[600] leading-none tracking-[-0.02em] [font-stretch:112%]">Stipend</span>
    </span>
  );
}
