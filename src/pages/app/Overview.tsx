import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  PageHeader,
  Panel,
  PaymentLedger,
  TextLink,
} from "@/components/app/Shared";
import { CountUp } from "@/components/motion/primitives";
import { CHECK_LABELS, CheckStrip } from "@/components/ui/CheckStrip";
import { useDemo } from "@/lib/demo/store";
import { agentSpend, dailySeries, kpis, ruleTally } from "@/lib/demo/selectors";
import { cn, usd, usdCompact, usdWhole } from "@/lib/utils";
import { chart } from "@/lib/chart";

export default function Overview() {
  const { state, resolvePending } = useDemo();
  const now = useMemo(() => new Date(), [state]);
  const k = useMemo(() => kpis(state, now), [state, now]);
  const series = useMemo(() => dailySeries(state, now), [state, now]);
  const tally = useMemo(() => ruleTally(state, now), [state, now]);
  const t = state.treasury;
  const cashPct = (t.cash / (t.cash + t.inYield)) * 100;

  const newest = useMemo(
    () =>
      [...state.payments].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [state.payments],
  );
  const held = newest.filter((p) => p.status === "pending");
  const checked30 = useMemo(
    () =>
      state.payments.filter(
        (p) => now.getTime() - new Date(p.createdAt).getTime() < 30 * 864e5,
      ).length,
    [state.payments, now],
  );
  const stoppedCount = tally
    .filter((r) => r.rule !== "approval_threshold")
    .reduce((s, r) => s + r.count, 0);
  const maxCount = Math.max(1, ...tally.map((r) => r.count));

  const agentsMonth = useMemo(
    () =>
      state.agents
        .map((a) => ({ agent: a, used: agentSpend(state, a.id, now).last30 }))
        .sort(
          (a, b) =>
            b.used / b.agent.mandate.monthlyLimit -
            a.used / a.agent.mandate.monthlyLimit,
        ),
    [state, now],
  );

  return (
    <div>
      <PageHeader
        title="Overview"
        lead={`${k.activeAgents} agents active at ${state.org.name}. ${checked30} payments checked in the last 30 days.`}
        actions={
          held.length > 0 ? (
            <a
              href="#waiting"
              className="inline-flex h-11 items-center gap-2.5 rounded-xl border border-signal/70 px-4 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-signal/10"
            >
              <span
                className="h-2.5 w-2.5 rounded-[3px] bg-signal"
                aria-hidden
              />
              {held.length} {held.length === 1 ? "payment" : "payments"} waiting
              for you
            </a>
          ) : undefined
        }
      />

      {/* The float and what the mandates did with it: the site's dark band, live. */}
      <section
        aria-labelledby="float-title"
        className="night rounded-3xl p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="flex min-w-0 flex-col">
            <h2
              id="float-title"
              className="text-[15px] font-normal text-ink-2 [font-stretch:100%]"
            >
              Float, in USDC
            </h2>
            <p className="mt-2 font-mono text-figure text-ink num">
              <CountUp value={k.totalBalance} format={usd} />
            </p>

            <div
              className="mt-8 flex h-3 gap-0.5"
              role="img"
              aria-label={`${cashPct.toFixed(0)}% cash buffer, ${(100 - cashPct).toFixed(0)}% in yield`}
            >
              <span
                className="h-full rounded-l-full bg-ink/60"
                style={{ width: `${cashPct}%` }}
              />
              <span className="h-full flex-1 rounded-r-full bg-accent" />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              <div>
                <dt className="flex items-center gap-2 text-[14px] text-ink-2">
                  <span
                    className="h-2.5 w-2.5 rounded-[3px] bg-ink/60"
                    aria-hidden
                  />{" "}
                  Cash buffer
                </dt>
                <dd className="mt-1 font-mono text-[20px] text-ink num">
                  <CountUp value={t.cash} format={usdWhole} />
                </dd>
                <dd className="text-[13px] text-muted">
                  {cashPct.toFixed(1)}%, target{" "}
                  {Math.round(t.bufferTarget * 100)}%
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-[14px] text-ink-2">
                  <span
                    className="h-2.5 w-2.5 rounded-[3px] bg-accent"
                    aria-hidden
                  />{" "}
                  In yield
                </dt>
                <dd className="mt-1 font-mono text-[20px] text-ink num">
                  <CountUp value={t.inYield} format={usdWhole} />
                </dd>
                <dd className="text-[13px] text-muted">T-bill fund</dd>
              </div>
              <div>
                <dt className="text-[14px] text-ink-2">Paid today</dt>
                <dd className="mt-1 font-mono text-[20px] text-ink num">
                  <CountUp value={k.volumeToday} format={usdWhole} />
                </dd>
                <dd className="text-[13px] text-muted">
                  {k.paymentsToday}{" "}
                  {k.paymentsToday === 1 ? "payment" : "payments"}, none delayed
                </dd>
              </div>
            </dl>

            {/* How to read the strip that sits beside every payment below. */}
            <div className="mt-10">
              <div className="border-t border-ink/10 pt-5">
                <p className="text-[14px] text-ink-2">
                  Every payment runs eight checks, in this order, before money
                  moves.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <CheckStrip
                    size="lg"
                    cells={[
                      "pass",
                      "pass",
                      "pass",
                      "pass",
                      "pass",
                      "pass",
                      "hold",
                      "idle",
                    ]}
                    label="Example: six checks passed, then held at the approval threshold"
                  />
                  <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-2">
                    <li className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-[4px] border border-accent bg-accent"
                        aria-hidden
                      />{" "}
                      Passed
                    </li>
                    <li className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-[4px] border border-accent"
                        aria-hidden
                      />{" "}
                      Held for a human
                    </li>
                    <li className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-[4px] border border-signal bg-signal"
                        aria-hidden
                      />{" "}
                      Blocked
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="text-title text-ink">What the mandates stopped</h2>
            <p className="mt-1 text-[15px] text-ink-2">
              <span className="font-mono text-ink num">
                {usdWhole(k.stopped30)}
              </span>{" "}
              across {stoppedCount} payments, last 30 days
            </p>
            <ol className="mt-5 border-t border-ink/10">
              {tally.map((r, i) => {
                const hold = r.rule === "approval_threshold";
                return (
                  <li
                    key={r.rule}
                    className="grid grid-cols-[auto_minmax(0,1fr)_2.5rem] items-center gap-x-3 border-b border-ink/10 py-2"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "h-3 w-3 rounded-[4px] border",
                        r.count === 0
                          ? "border-ink/25"
                          : hold
                            ? "border-accent"
                            : "border-signal bg-signal",
                      )}
                    />
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-[14px]",
                          r.count ? "text-ink" : "text-muted",
                        )}
                      >
                        {CHECK_LABELS[i]}
                        {hold && r.count > 0 && (
                          <span className="text-muted">, held for a human</span>
                        )}
                      </span>
                      <span className="mt-1 block h-1 overflow-hidden rounded-full bg-ink/[0.06]">
                        <span
                          className={cn(
                            "block h-full origin-left rounded-full",
                            hold ? "bg-accent" : "bg-signal",
                          )}
                          style={{ transform: `scaleX(${r.count / maxCount})` }}
                        />
                      </span>
                    </span>
                    <span
                      className={cn(
                        "text-right font-mono text-[15px] num",
                        r.count ? "text-ink" : "text-muted",
                      )}
                    >
                      {r.count}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {held.length > 0 && (
        <Panel
          id="waiting"
          className="mt-6 scroll-mt-28 border-signal/60"
          title="Waiting for you"
          meta={`${held.length} ${held.length === 1 ? "payment is" : "payments are"} held above an approval threshold.`}
          action={
            held.length > 4 ? (
              <TextLink to="/app/payments?status=pending">
                All held payments
              </TextLink>
            ) : undefined
          }
        >
          <PaymentLedger
            payments={held.slice(0, 4)}
            agents={state.agents}
            vendors={state.vendors}
            onResolve={resolvePending}
            time="ago"
          />
        </Panel>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <Panel
          className="flex flex-col"
          title="Volume"
          meta={
            <>
              <span className="font-mono text-ink num">
                {usdWhole(k.volume30)}
              </span>{" "}
              approved,{" "}
              <span className="font-mono text-ink num">
                {usdWhole(k.stopped30)}
              </span>{" "}
              stopped, last 30 days
            </>
          }
          action={
            <div className="flex items-center gap-4 text-[14px] text-ink-2">
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-[3px] bg-accent"
                  aria-hidden
                />{" "}
                Approved
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-[3px] bg-signal"
                  aria-hidden
                />{" "}
                Stopped
              </span>
            </div>
          }
        >
          <div
            className="h-80"
            role="img"
            aria-label={`Daily payment volume for 30 days. ${usdWhole(k.volume30)} approved and ${usdWhole(k.stopped30)} stopped by mandates.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={series}
                margin={{ top: 4, right: 0, left: -4, bottom: 0 }}
                barCategoryGap="22%"
              >
                <CartesianGrid stroke={chart.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: chart.muted, fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: chart.axis }}
                  interval="preserveStartEnd"
                  minTickGap={36}
                />
                <YAxis
                  tick={{
                    fill: chart.muted,
                    fontSize: 12,
                    fontFamily: "var(--font-mono)",
                  }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => usdCompact(v)}
                  width={52}
                />
                <Tooltip
                  cursor={{ fill: chart.cursor }}
                  contentStyle={chart.tooltip}
                  labelStyle={{ color: chart.ink, marginBottom: 4 }}
                  formatter={(value, name) => [
                    usd(Number(value)),
                    name === "volume" ? "Approved" : "Stopped",
                  ]}
                />
                <Bar
                  dataKey="volume"
                  stackId="day"
                  fill={chart.accent}
                  stroke={chart.surface}
                  strokeWidth={1}
                  maxBarSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="stopped"
                  stackId="day"
                  fill={chart.signal}
                  stroke={chart.surface}
                  strokeWidth={1}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={18}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Budgets" meta="Spend against each 30-day budget">
          <ul className="border-t border-ink/10">
            {agentsMonth.map(({ agent, used }) => {
              const pct = Math.min(
                100,
                (used / agent.mandate.monthlyLimit) * 100,
              );
              return (
                <li key={agent.id} className="border-b border-ink/10 py-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      to={`/app/agents/${agent.id}`}
                      viewTransition
                      className="truncate font-mono text-[14px] text-ink hover:text-accent-ink"
                    >
                      {agent.name}
                    </Link>
                    <span className="shrink-0 text-[13px] text-muted">
                      <span className="font-mono text-ink-2 num">{usdWhole(used)}</span> of{" "}
                      <span className="font-mono num">{usdWhole(agent.mandate.monthlyLimit)}</span>
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.08]"
                    role="img"
                    aria-label={`${agent.name}: ${Math.round(pct)}% of its 30-day budget used`}
                  >
                    <div
                      className={cn(
                        "h-full origin-left rounded-full",
                        pct > 85 ? "bg-signal" : "bg-accent",
                      )}
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>
                  {agent.status !== "active" && (
                    <p
                      className={cn(
                        "mt-1 text-[13px]",
                        agent.status === "killed"
                          ? "text-bad-ink"
                          : "text-muted",
                      )}
                    >
                      {agent.status === "killed" ? "Killed" : "Paused"}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Recent payments"
        action={<TextLink to="/app/payments">All payments</TextLink>}
      >
        <PaymentLedger
          payments={newest.filter((p) => p.status !== "pending").slice(0, 8)}
          agents={state.agents}
          vendors={state.vendors}
          time="ago"
        />
      </Panel>
    </div>
  );
}
