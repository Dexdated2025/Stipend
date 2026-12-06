import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { buttonClass, LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#product", label: "Product" },
  { href: "#developers", label: "Developers" },
  { href: "#design-partners", label: "Partners" },
];

/** A floating pill: the wordmark, four anchors, one action. It gains a shadow once the page moves. */
export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[300] px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex h-14 max-w-[1040px] items-center justify-between rounded-2xl border bg-paper-2 pl-4 pr-2 transition-[box-shadow,border-color] duration-200 ease-out",
          scrolled || open ? "border-ink/10 shadow-lift" : "border-ink/[0.07]",
        )}
      >
        <Link to="/" aria-label="Stipend home" className="rounded-md">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="inline-flex h-10 items-center rounded-lg px-3 text-[15px] text-ink-2 transition-colors duration-150 hover:bg-ink/[0.05] hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden md:block">
          <LinkButton to="/app" viewTransition variant="solid" size="md">
            Launch demo
          </LinkButton>
        </div>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 hover:bg-ink/[0.05] hover:text-ink md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className="mx-auto mt-2 max-w-[1040px] animate-fade-up rounded-2xl border border-ink/10 bg-paper-2 p-2 shadow-float md:hidden"
        >
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center rounded-lg px-3 text-base text-ink-2 hover:bg-ink/[0.05] hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <Link to="/app" viewTransition className={buttonClass("solid", "lg", "mt-2 w-full")}>
            Launch demo
          </Link>
        </div>
      )}
    </header>
  );
}
