import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Theme } from "@astryxdesign/core/theme";
import {
  ArrowLeft,
  Bot,
  Building2,
  Check,
  ChevronDown,
  FileCheck2,
  LayoutDashboard,
  Menu,
  Network,
  Play,
  Receipt,
  RotateCcw,
  Settings,
  Wallet,
  X,
} from "lucide-react";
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
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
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
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/agents", label: "Agents", icon: Bot },
  { to: "/app/mandates", label: "Mandates", icon: FileCheck2 },
  { to: "/app/payments", label: "Payments", icon: Receipt },
  { to: "/app/treasury", label: "Treasury", icon: Wallet },
  { to: "/app/testnet", label: "Testnet", icon: Network },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function Shell() {
  const { state, resetDemo } = useDemo();
  const { openSimulator } = useSimulator();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const location = useLocation();
  const outlet = useOutlet();
  const wallet = useTestnetWallet();
  const pending = state.payments.filter((p) => p.status === "pending").length;

  useEffect(() => setMobileOpen(false), [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const renderSidebar = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link to="/" aria-label="Stipend home" className="rounded-md">
          <Logo />
        </Link>
      </div>
      <div className="px-3">
        <OrgSwitcher name={state.org.name} />
      </div>
      <nav aria-label="Dashboard" className="mt-6 flex-1 overflow-y-auto px-3">
        <ul className="space-y-0.5">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                viewTransition
                className={({ isActive }) =>
                  cn(
                    "flex h-9 items-center gap-3 rounded-lg px-3 text-[14px] transition-colors duration-150",
                    isActive ? "bg-ink/[0.08] text-ink shadow-inset" : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={cn("h-4 w-4 shrink-0", isActive ? "text-accent-ink" : "text-muted")} strokeWidth={1.75} aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {item.label === "Payments" && pending > 0 && (
                      <span className="font-mono text-[12px] text-signal-ink" aria-label={`${pending} pending`}>
                        {pending}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-2 border-t border-ink/10 p-3">
        <WalletButton />
        <Button variant="primary" size="md" className="w-full" onClick={() => openSimulator()}>
          <Play className="h-4 w-4" aria-hidden /> Simulate payment
        </Button>
        <div className="flex gap-1">
          <Link to="/" className="flex h-9 flex-1 items-center gap-2 rounded-lg px-3 text-[13px] text-ink-2 hover:bg-ink/[0.05] hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to site
          </Link>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] text-ink-2 hover:bg-ink/[0.05] hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="night min-h-screen">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[500] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
      >
        Skip to content
      </a>
      <div className="sticky top-0 z-30 flex h-8 items-center justify-center gap-2 border-b border-ink/10 bg-deep px-4 text-center text-[13px] text-ink-2">
        <span className="h-2 w-2 shrink-0 rounded-[3px] bg-signal" aria-hidden />
        {wallet.onChain ? "Testnet live on Base Sepolia. Test tokens only." : "Demo mode. Simulated data on Base Sepolia."}
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed bottom-0 left-0 top-8 z-20 hidden w-64 border-r border-ink/10 bg-deep lg:block">{renderSidebar()}</aside>

      {/* Mobile top bar */}
      <div className="sticky top-8 z-20 flex h-14 items-center justify-between border-b border-ink/10 bg-paper px-4 lg:hidden">
        <Link to="/" aria-label="Stipend home">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <Button variant="primary" size="sm" onClick={() => openSimulator()}>
            <Play className="h-3.5 w-3.5" aria-hidden /> Simulate
          </Button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 hover:bg-ink/[0.05] hover:text-ink"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-night/70"
              onClick={() => setMobileOpen(false)}
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 left-0 top-0 w-72 border-r border-ink/10 bg-deep"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-2 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-2 hover:bg-ink/[0.05] hover:text-ink"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
              {renderSidebar()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main id="app-main" className="lg:pl-64">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <Suspense fallback={<PageSkeleton />}>{outlet}</Suspense>
        </div>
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

function OrgSwitcher({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 rounded-lg border border-ink/10 bg-paper-2 px-3 py-2 text-left transition-colors duration-150 hover:border-ink/25"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent font-display text-sm font-semibold text-paper-2 [font-stretch:112%]">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium text-ink">{name}</span>
          <span className="block text-[12px] text-muted">Base Sepolia</span>
        </span>
        <ChevronDown className="h-4 w-4 text-muted" aria-hidden />
      </button>
      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1 animate-fade-up rounded-lg border border-ink/10 bg-paper-3 p-1 shadow-float">
          <div className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-ink">
            <Building2 className="h-4 w-4 text-muted" aria-hidden />
            <span className="flex-1 truncate">{name}</span>
            <Check className="h-4 w-4 text-accent-ink" aria-hidden />
          </div>
          <p className="px-2 py-2 text-[13px] text-muted">More organisations are available after the beta.</p>
        </div>
      )}
    </div>
  );
}

function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-9 w-48" />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, k) => (
          <div key={k} className="skeleton h-24 rounded-xl" />
        ))}
      </div>
      <div className="skeleton mt-6 h-80 rounded-xl" />
    </div>
  );
}
