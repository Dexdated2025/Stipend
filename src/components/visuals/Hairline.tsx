import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
// The Hairline kernel and the Stipend figure are kept byte for byte as the skill ships and
// writes them, and loaded as text, so neither is ever edited to fit the site.
import kernelSource from "@/lib/hairline/kernel.js?raw";
import mandateSource from "@/lib/hairline/mandate.js?raw";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Kernel = any;

interface Figure {
  name: string;
  means: string;
  range: [number, number, number];
  tour: Array<[number, number] | null> | null;
  mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string | null } }, value: number) => {
    set: (v: number) => void;
    destroy: () => void;
  };
}

let kernel: Kernel | null = null;
const figures = new Map<string, Figure>();

function getKernel(): Kernel {
  if (!kernel) kernel = new Function(`${kernelSource}\n;return HL;`)();
  return kernel;
}

function getFigure(source: string): Figure {
  const hit = figures.get(source);
  if (hit) return hit;
  let figure: Figure | null = null;
  new Function("HL", "hairline", source)(getKernel(), (f: Figure) => {
    figure = f;
  });
  if (!figure) throw new Error("hairline: the figure did not register");
  figures.set(source, figure);
  return figure;
}

/** The value the figure gets at an intensity from 0 to 1, as the package maps it. */
function at(range: [number, number, number], i: number) {
  const [lo, mid, hi] = range;
  return i <= 0.5 ? lo + (i / 0.5) * (mid - lo) : mid + ((i - 0.5) / 0.5) * (hi - mid);
}

export type MandateState = "rest" | "within" | "held";

/**
 * The Stipend mark, built as a Hairline figure: an agent (the puck) moves freely inside its
 * mandate (the tray) and is held at the rim. Hover or touch to move it.
 */
export function MandateFigure({
  className,
  onState,
  touring = true,
}: {
  className?: string;
  onState?: (s: MandateState) => void;
  /** Whether an unseen pointer walks the figure's tour. A real pointer always takes over. */
  touring?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const onStateRef = useRef(onState);
  onStateRef.current = onState;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const HL = getKernel();
    const figure = getFigure(mandateSource);
    HL.inject(document);
    stage.setAttribute("data-hairline", figure.name);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage) as SVGSVGElement;
    let text: string | null = null;
    const read = {
      get textContent() {
        return text;
      },
      set textContent(value: string | null) {
        text = value == null ? "" : String(value);
        if (text === "rest" || text === "within" || text === "held") onStateRef.current?.(text);
      },
    };
    const handle = figure.mount({ stage, svg, read }, at(figure.range, 0.5));
    if (text === null) read.textContent = "rest";
    setMounted(true);
    return () => {
      setMounted(false);
      handle.destroy();
      svg.remove();
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !mounted || !touring) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const figure = getFigure(mandateSource);
    if (!figure.tour) return;
    const t = getKernel().tour(stage, figure.tour, () => {});
    return () => t.stop();
  }, [mounted, touring]);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="The Stipend mark as a tray and a puck. The puck, an agent, moves anywhere inside the tray, its mandate, and stops at the rim."
      className={cn("w-full cursor-crosshair", className)}
    />
  );
}

/** A pause control for the figure's tour, for anyone who wants the page still. */
export function TourToggle({ on, onChange, className }: { on: boolean; onChange: (v: boolean) => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={!on}
      aria-label={on ? "Pause the figure's tour" : "Play the figure's tour"}
      title={on ? "Pause the tour" : "Play the tour"}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-ink/5 hover:text-ink motion-reduce:hidden",
        className,
      )}
    >
      {on ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
    </button>
  );
}
