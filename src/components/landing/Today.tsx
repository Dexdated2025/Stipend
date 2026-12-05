import { cn } from "@/lib/utils";

// What is real and what is simulated, as the README states it (section 8).
const ROWS: Array<{ part: string; real: boolean; detail: string }> = [
  { part: "Mandate rule engine", real: true, detail: "Eight checks on every payment, the same code that runs this page" },
  { part: "Wallet connection", real: true, detail: "MetaMask or any EIP-6963 wallet, on Base Sepolia" },
  { part: "Mandate signatures", real: true, detail: "EIP-712, verified in the browser and shown on the Passport" },
  { part: "Settlement", real: true, detail: "Approved payments sent as test USDC on Base Sepolia" },
  { part: "Agent wallets and payments", real: false, detail: "Seeded in the demo dashboard, saved in your browser" },
  { part: "Treasury and yield", real: false, detail: "Illustrative 4% APY, not guaranteed" },
];

export function Today() {
  return (
    <section aria-labelledby="today-title" className="border-b border-ink/10 py-24 sm:py-32">
      <div className="page">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <h2 id="today-title" className="max-w-[16ch] text-section">
            What runs today, and what is simulated.
          </h2>
          <p className="max-w-[30rem] self-end text-lead text-ink-2">Testnet only. Nothing touches mainnet or moves real money.</p>
        </div>

        <div className="mt-14">
          <div className="hidden grid-cols-[minmax(0,3fr)_minmax(0,1.6fr)_minmax(0,6fr)] gap-6 border-b border-ink/20 pb-3 text-[14px] text-muted md:grid" aria-hidden="true">
            <span>Part</span>
            <span>Status</span>
            <span>Detail</span>
          </div>
          <ul>
            {ROWS.map((r) => (
              <li
                key={r.part}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-b border-ink/10 py-4 md:grid-cols-[minmax(0,3fr)_minmax(0,1.6fr)_minmax(0,6fr)]"
              >
                <span className="text-[17px] font-medium text-ink">{r.part}</span>
                <span className={cn("inline-flex items-center gap-2 text-[15px]", r.real ? "text-accent-ink" : "text-muted")}>
                  <span className={cn("h-3 w-3 rounded-[4px]", r.real ? "bg-accent" : "bg-ink/25")} aria-hidden />
                  {r.real ? "Real" : "Simulated"}
                </span>
                <span className="col-span-2 text-[15px] text-ink-2 md:col-span-1">{r.detail}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </section>
  );
}
