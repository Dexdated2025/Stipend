const ROWS = [
  { without: "No mandate", with: "Rules enforced before money moves", module: "Guardrails" },
  { without: "No proof", with: "Every payment signed and on record", module: "Passport" },
  { without: "Idle cash", with: "Float earns, payments never wait", module: "Sweep" },
];

/** The problem, said once, as a ledger: what agents have today against what Stipend gives them. */
export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="border-t border-ink/10 py-24 sm:py-32">
      <div className="page grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <h2 id="problem-title" className="max-w-[14ch] text-section">
          Agents can pay. Nobody set the rules.
        </h2>
        <div>
          <div className="hidden grid-cols-[minmax(0,4fr)_minmax(0,7fr)_6.5rem] gap-6 border-b border-ink/15 pb-3 text-sm text-muted sm:grid" aria-hidden="true">
            <span>Agents today</span>
            <span>With Stipend</span>
            <span className="text-right">Module</span>
          </div>
          <ul>
            {ROWS.map((r) => (
              <li
                key={r.module}
                className="grid grid-cols-1 gap-1 border-b border-ink/10 py-5 sm:grid-cols-[minmax(0,4fr)_minmax(0,7fr)_6.5rem] sm:gap-6 sm:py-6"
              >
                <span className="text-title text-muted line-through decoration-signal decoration-2">
                  <span className="sr-only">Today: </span>
                  {r.without}
                </span>
                <span className="text-title text-ink">
                  <span className="sr-only">With Stipend: </span>
                  {r.with}
                </span>
                <a href="#product" className="mt-1 text-[15px] font-medium text-accent-ink underline-offset-4 hover:underline sm:mt-0 sm:text-right">
                  {r.module}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
