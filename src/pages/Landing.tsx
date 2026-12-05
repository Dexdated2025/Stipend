import { SiteNav } from "@/components/landing/SiteNav";
import { Hero } from "@/components/landing/Hero";
import { Problem } from "@/components/landing/Problem";
import { PaymentConsole } from "@/components/landing/PaymentConsole";
import { Modules } from "@/components/landing/Modules";
import { Developers } from "@/components/landing/Developers";
import { Today } from "@/components/landing/Today";
import { DesignPartnerSection } from "@/components/landing/DesignPartnerForm";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[500] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="main">
        <Hero />
        <Problem />
        <PaymentConsole />
        <Modules />
        <Developers />
        <Today />
        <DesignPartnerSection />
      </main>
      <SiteFooter />
    </div>
  );
}
