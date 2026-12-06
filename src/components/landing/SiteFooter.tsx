import { Link } from "react-router-dom";
import { Logo } from "@/components/ui/Logo";

// Set VITE_CONTACT_EMAIL in your .env to show a Contact link.
const CONTACT = import.meta.env.VITE_CONTACT_EMAIL;

const linkClass = "inline-flex h-11 items-center text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink";

/** A colophon block: the mark, what Stipend is and where it stands, the page's real links, the legal line. */
export function SiteFooter() {
  return (
    <footer className="night">
      <div className="page grid grid-cols-1 gap-10 py-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
        <div>
          <Logo />
          <p className="mt-5 max-w-[38rem] text-[15px] leading-relaxed text-ink-2">
            Stipend is the mandate layer for AI agents, in private beta. The dashboard is a demo with simulated data on the
            Base Sepolia testnet; wallet signatures and test-USDC settlements are real.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap content-start gap-x-6 md:justify-end">
          <a href="#how-it-works" className={linkClass}>
            How it works
          </a>
          <a href="#product" className={linkClass}>
            Product
          </a>
          <a href="#developers" className={linkClass}>
            Developers
          </a>
          <Link to="/app" viewTransition className={linkClass}>
            Demo
          </Link>
          {CONTACT && (
            <a href={`mailto:${CONTACT}`} className={linkClass}>
              Contact
            </a>
          )}
        </nav>
      </div>
      <div className="border-t border-ink/10">
        <div className="page flex flex-col gap-1 py-6 text-[13px] text-muted sm:flex-row sm:justify-between">
          <p>© 2026 Stipend</p>
          <p>Not an offer of financial products. Yield figures are illustrative.</p>
        </div>
      </div>
    </footer>
  );
}
