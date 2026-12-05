import { LinkButton } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { CheckStrip } from "@/components/ui/CheckStrip";

export default function NotFound() {
  return (
    <main className="page flex min-h-screen flex-col justify-center py-16">
      <Logo />
      <CheckStrip
        className="mt-16"
        size="lg"
        cells={["pass", "fail", "idle", "idle", "idle", "idle", "idle", "idle"]}
        label="Blocked at the second check"
      />
      <h1 className="mt-6 max-w-[16ch] text-section">This page is outside the mandate.</h1>
      <p className="mt-4 max-w-[34rem] text-lead text-ink-2">The link may be broken, or the page may have moved.</p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <LinkButton to="/" variant="solid" size="lg">
          Back to the site
        </LinkButton>
        <LinkButton to="/app" variant="halo" size="lg">
          Open the demo
        </LinkButton>
      </div>
    </main>
  );
}
