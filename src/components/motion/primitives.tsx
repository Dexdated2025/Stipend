// Motion primitives. Motion on Stipend answers an action (a toggle, a new payment, a changed number);
// nothing flies in on scroll and nothing loops. Reduced motion is handled by <MotionConfig reducedMotion="user">.

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One easing curve and two springs for the whole product. */
export const ease = [0.22, 1, 0.36, 1] as const;
export const spring = { type: "spring", stiffness: 300, damping: 34, mass: 0.9 } as const;
export const softSpring = { type: "spring", stiffness: 160, damping: 26 } as const;

/** Kept for older call sites: renders its children in place, with no entrance. */
export function Reveal({ children, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function Stagger({ children, className }: { children: ReactNode; className?: string; gap?: number }) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

/** Tweens a figure to its new value when it changes. The first value shows at once. */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  duration = 0.6,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(() => format(value));
  const current = useRef(value);

  useEffect(() => {
    if (!inView || current.current === value) return;
    if (reduce) {
      current.current = value;
      setDisplay(format(value));
      return;
    }
    const controls = animate(current.current, value, {
      duration,
      ease,
      onUpdate: (v) => {
        current.current = v;
        setDisplay(format(v));
      },
    });
    return () => controls.stop();
  }, [inView, value]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
    </span>
  );
}
