import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useOutlet } from "react-router-dom";
import { Theme } from "@astryxdesign/core/theme";
import { ArrowLeft, Menu, Play, RotateCcw, X } from "lucide-react";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { DemoProvider, useDemo } from "@/lib/demo/store";
import { SimulatorProvider, useSimulator } from "./Simulator";
import { Web3Provider } from "@/components/web3/Web3Provider";
import { WalletButton } from "@/components/web3/WalletButton";
import { useTestnetWallet } from "@/lib/web3/hooks";
import { cn } from "@/lib/utils";

export default function AppShell() {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      <Web3Provider>
        <DemoProvider>
          <SimulatorProvider>
            <Shell />
          </SimulatorProvider>
        </DemoProvider>
      </Web3Provider>
    </Theme>
  );
}

const nav = [
  { to: "/app", label: "Overview", end: true },
  { to: "/app/agents", label: "Agents" },
  { to: "/app/mandates", label: "Mandates" },
  { to: "/app/payments", label: "Payments" },
  { to: "/app/treasury", label: "Treasury" },
  { to: "/app/testnet", label: "Testnet" },
  { to: "/app/settings", label: "Settings" },
];

function Shell() {
  const { state, resetDemo } = useDemo();
  const { openSimulator } = useSimulator();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const outlet = useOutlet();
  const wallet = useTestnetWallet();
  const pending = state.payments.filter((p) => p.status === "pending").length;

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const link = (item: (typeof nav)[number], size: "pill" | "menu") => (
    <NavLink
      to={item.to}
      end={item.end}
      viewTransition
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2 rounded-lg transition-colors duration-150",
          size === "pill" ? "h-10 px-3 text-[15px]" : "h-12 px-3 text-base",
          isActive ? "bg-ink/[0.07] font-medium text-ink" : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
        )
      }
    >
      {item.label}
      {item.label === "Payments" && pending > 0 && (
        <span className="font-mono text-[13px] text-signal-ink num" aria-label={`${pending} waiting for approval`}>
          {pending}
        </span>
      )}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-paper">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[500] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
      >
        Skip to content
      </a>

      {/* The honesty strip: what this is, and the two ways out of it. */}
      <div className="night">
        <div className="page flex h-10 items-center justify-between gap-4 text-[13px]">
          <p className="flex min-w-0 items-center gap-2 text-ink-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px] bg-signal" aria-hidden />
            <span className="truncate">
              {wallet.onChain ? "Testnet live on Base Sepolia. Test tokens only." : "Demo mode. Simulated data on Base Sepolia."}
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-ink-2 hover:bg-ink/[0.08] hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden /> <span className="hidden sm:inline">Reset demo</span>
              <span className="sm:hidden">Reset</span>
            </button>
            <Link to="/" viewTransition className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-ink-2 hover:bg-ink/[0.08] hover:text-ink">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> <span className="hidden sm:inline">Back to site</span>
              <span className="sm:hidden">Site</span>
            </Link>
          </div>
        </div>
      </div>

      {/* The site's floating pill, carrying the dashboard's pages and its one action. */}
      <header className="sticky top-0 z-[300] px-3 pt-3 sm:px-4">
        <nav
          aria-label="Dashboard"
          className={cn(
            "mx-auto flex h-14 max-w-page items-center gap-3 rounded-2xl border bg-paper-2 pl-4 pr-2 transition-[box-shadow,border-color] duration-200 ease-out",
            scrolled || menuOpen ? "border-ink/10 shadow-lift" : "border-ink/[0.07]",
          )}
        >
          <Link to="/" aria-label="Stipend home" className="shrink-0 rounded-md">
            <Logo />
          </Link>
          <ul className="ml-3 hidden flex-1 items-center gap-0.5 xl:flex">
            {nav.map((item) => (
              <li key={item.to}>{link(item, "pill")}</li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden w-[168px] xl:block">
              <WalletButton compact />
            </div>
            <Button variant="primary" size="md" className="hidden sm:inline-flex" onClick={() => openSimulator()}>
              <Play className="h-4 w-4" aria-hidden /> Simulate payment
            </Button>
            <Button variant="primary" size="sm" className="sm:hidden" onClick={() => openSimulator()}>
              <Play className="h-3.5 w-3.5" aria-hidden /> Simulate
            </Button>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 hover:bg-ink/[0.05] hover:text-ink xl:hidden"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="app-menu"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div id="app-menu" className="mx-auto mt-2 max-w-page animate-fade-up rounded-2xl border border-ink/10 bg-paper-2 p-2 shadow-float xl:hidden">
            <ul className="grid grid-cols-1 sm:grid-cols-2">
              {nav.map((item) => (
                <li key={item.to}>{link(item, "menu")}</li>
              ))}
            </ul>
            <div className="mt-2 border-t border-ink/10 p-2 pt-4">
              <WalletButton />
            </div>
          </div>
        )}
      </header>

      <main id="app-main" className="page pb-24 pt-10 sm:pt-14">
        <Suspense fallback={<PageSkeleton />}>{outlet}</Suspense>
      </main>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset the demo?"
        description="This restores the original agents, payments and treasury."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              variant="solid"
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
                toast({ title: "Demo reset", description: "Seed data restored.", tone: "info" });
              }}
            >
              Reset demo
            </Button>
          </>
        }
      >
        <p className="text-[15px] text-ink-2">Your signed mandates and testnet settlements in this browser are cleared too.</p>
      </Modal>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-11 w-64 rounded-lg" />
      <div className="skeleton mt-3 h-6 w-96 max-w-full rounded-lg" />
      <div className="skeleton mt-10 h-72 rounded-3xl" />
      <div className="skeleton mt-6 h-96 rounded-3xl" />
    </div>
  );
}

