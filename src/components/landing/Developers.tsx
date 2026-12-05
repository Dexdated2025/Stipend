import { useState, type ReactNode } from "react";
import { Check, Copy, Terminal, Webhook, Workflow } from "lucide-react";
import { copyText } from "@/lib/utils";

const SNIPPET = `import { Stipend } from "@stipend/sdk";

const stipend = new Stipend({ apiKey: process.env.STIPEND_API_KEY });

const agent = await stipend.agents.create({ name: "research-agent" });

await stipend.mandates.set(agent.id, {
  dailyLimit: 2500,
  perTxCap: 500,
  allowedVendors: ["nimbus-llm", "quarry-search"],
});

const receipt = await stipend.pay(agent.id, {
  vendor: "quarry-search",
  amount: 12.4,
});`;

const TOKEN_RE = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(import|from|const|await|new)\b|\b(\d+(?:\.\d+)?)\b/gm;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const [text, comment, str, kw, num] = m;
    const cls = comment ? "text-muted" : str ? "text-signal-ink" : kw ? "text-accent-ink" : num ? "text-ok-ink" : "";
    out.push(
      <span key={k++} className={cls}>
        {text}
      </span>,
    );
    last = m.index + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

const features = [
  { icon: Terminal, title: "TypeScript SDK" },
  { icon: Workflow, title: "MCP server" },
  { icon: Webhook, title: "Webhooks" },
];

export function Developers() {
  const [copied, setCopied] = useState(false);

  return (
    <section id="developers" aria-labelledby="dev-title" className="night py-24 sm:py-32">
      <div className="page grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 id="dev-title" className="text-section">
            Mandates in code.
          </h2>
          <p className="mt-5 max-w-[26rem] text-lead text-ink-2">One call gives an agent a wallet and its rules.</p>
          <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {features.map((f) => (
              <li key={f.title} className="flex h-14 items-center gap-3 text-[17px] text-ink">
                <f.icon className="h-[18px] w-[18px] text-ink-2" strokeWidth={1.5} aria-hidden />
                {f.title}
              </li>
            ))}
          </ul>
        </div>

        <figure className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-deep">
            <div className="flex items-center justify-between border-b border-ink/10 py-1.5 pl-5 pr-2">
              <span className="font-mono text-[13px] text-ink-2">agent.ts</span>
              <button
                type="button"
                onClick={async () => {
                  if (await copyText(SNIPPET)) {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1600);
                  }
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-[13px] text-ink-2 transition-colors duration-150 hover:bg-ink/[0.06] hover:text-ink"
                aria-label="Copy code"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-ok-ink" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13.5px] leading-[1.7] text-ink" aria-label="SDK example">
              <code>{highlight(SNIPPET)}</code>
            </pre>
            <div className="border-t border-ink/10 bg-paper/60 px-5 py-4 font-mono text-[13px] leading-relaxed">
              <p className="text-muted">$ node agent.ts</p>
              <p className="text-ink">mandate.check 8/8 passed</p>
              <p className="text-ink">
                <span className="text-signal-ink">approved</span> <span className="text-muted">in 0s, tx 0x9f3a…c21e</span>
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-[13px] text-muted">SDK preview. The API may change before general availability.</figcaption>
        </figure>
      </div>
    </section>
  );
}
