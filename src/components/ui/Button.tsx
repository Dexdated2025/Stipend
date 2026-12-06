import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

// primary = tangerine, the one action to take. One per view.
// solid   = ink fill, a strong second action.
// halo    = outlined, the quiet second action (the name is kept for older call sites).
// ghost   = text only.
// danger  = destructive.
export type ButtonVariant = "primary" | "solid" | "halo" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium " +
  "transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out " +
  "active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-signal text-night shadow-inset hover:bg-signal/90 active:bg-signal/80",
  solid: "bg-ink text-paper hover:bg-ink/85 active:bg-ink/75",
  halo: "border border-ink/25 bg-transparent text-ink hover:border-ink/50 hover:bg-ink/[0.04] active:bg-ink/[0.07]",
  ghost: "text-ink-2 hover:bg-ink/[0.05] hover:text-ink active:bg-ink/[0.08]",
  danger: "border border-bad-ink/45 text-bad-ink hover:bg-bad/10 active:bg-bad/15",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 rounded-md px-3 text-[13px]",
  md: "h-10 rounded-lg px-4 text-sm",
  lg: "h-12 rounded-xl px-5 text-[15px]",
};

export function buttonClass(variant: ButtonVariant = "halo", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "halo", size = "md", className, type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...props} />;
});

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function LinkButton({ variant = "halo", size = "md", className, ...props }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
