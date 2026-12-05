import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowUpRight, Hourglass, Play } from "lucide-react";
import { ActivityFeed, KpiCard, PageHeader } from "@/components/app/Shared";
import { useSimulator } from "@/components/app/Simulator";
import { Button } from "@/components/ui/Button";
import { Stagger, StaggerItem } from "@/components/motion/primitives";
import { useDemo } from "@/lib/demo/store";
import { activityFeed, dailySeries, kpis } from "@/lib/demo/selectors";
import { usd, usdCompact } from "@/lib/utils";
import { chart } from "@/lib/chart";

export default function Overview() {
  const { state } = useDemo();
  const { openSimulator } = useSimulator();
  const k = useMemo(() => kpis(state), [state]);
  const series = useMemo(() => dailySeries(state), [state]);
  const feed = useMemo(() => activityFeed(state, 10), [state]);
  const t = state.treasury;
  const bufferPct = Math.round((t.cash / (t.cash + t.inYield)) * 100);

  return (
    <div>
      <PageHeader
        title="Overview"
        description={`${state.org.name}, ${k.activeAgents} active agents, last 30 days`}
        actions={
          <Button variant="primary" className="hidden sm:inline-flex" onClick={() => openSimulator()}>
            <Play className="h-4 w-4" aria-hidden /> Simulate payment
          </Button>
        }
      />

      <Stagger className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6" gap={0.05}>
        <StaggerItem><KpiCard label="Total balance" value={k.totalBalance} format={usdCompact} sub="USDC" accent="blue" /></StaggerItem>
        <StaggerItem><KpiCard label="Cash buffer" value={k.cash} format={usdCompact} sub={`${bufferPct}% of float, target ${Math.round(t.bufferTarget * 100)}%`} /></StaggerItem>
        <StaggerItem><KpiCard label="In yield" value={k.inYield} format={usdCompact} sub="T-bill fund" /></StaggerItem>
        <StaggerItem><KpiCard label="Paid today" value={k.paymentsToday} sub={usd(k.volumeToday)} /></StaggerItem>
        <StaggerItem><KpiCard label="Blocked" value={k.blocked30} sub="By policy, last 30 days" accent="orange" /></StaggerItem>
        <StaggerItem><KpiCard label="Delayed" value={k.delayed} sub="Payments never wait" /></StaggerItem>
      </Stagger>

      {k.pending > 0 && (
        <Link
          to="/app/payments?status=pending"
          viewTransition
          className="mt-4 flex h-12 items-center justify-between rounded-xl border border-signal/50 bg-signal/10 px-4 text-[15px] text-ink transition-colors duration-150 hover:bg-signal/15"
        >
          <span className="flex items-center gap-3">
            <Hourglass className="h-4 w-4 text-signal-ink" aria-hidden />
            <span>
              <span className="font-mono text-signal-ink">{k.pending}</span> payments waiting for your approval
            </span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-signal-ink" aria-hidden />
        </Link>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[17px] text-ink [font-stretch:100%]">Volume</h2>
              <p className="mt-1 text-[14px] text-ink-2">
                <span className="font-mono text-ink">{usd(k.volume30)}</span> approved across {k.count30} payments
              </p>
            </div>
            <div className="flex items-center gap-4 text-[13px] text-ink-2">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-accent" aria-hidden /> Approved</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-signal" aria-hidden /> Blocked</span>
            </div>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                <CartesianGrid stroke={chart.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: chart.muted, fontSize: 12 }} tickLine={false} axisLine={{ stroke: chart.axis }} interval="preserveStartEnd" minTickGap={28} />
                <YAxis yAxisId="v" tick={{ fill: chart.muted, fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => usdCompact(v)} width={56} />
                <YAxis yAxisId="b" orientation="right" allowDecimals={false} tick={{ fill: chart.muted, fontSize: 12 }} tickLine={false} axisLine={false} width={40} label={{ value: "Blocked", angle: 90, position: "insideRight", fill: chart.muted, fontSize: 12, dx: 6 }} />
                <Tooltip
                  cursor={{ fill: chart.cursor }}
                  contentStyle={chart.tooltip}
                  labelStyle={{ color: chart.ink, marginBottom: 4 }}
                  formatter={(value, name) => (name === "volume" ? [usd(Number(value)), "Approved"] : [String(value), "Blocked"])}
                />
                <Bar yAxisId="v" dataKey="volume" fill={chart.accent} radius={[3, 3, 0, 0]} maxBarSize={16} isAnimationActive={false} />
                <Line
                  yAxisId="b"
                  dataKey="blocked"
                  stroke="transparent"
                  isAnimationActive={false}
                  activeDot={false}
                  dot={(props: { cx?: number; cy?: number; index?: number; value?: number | string }) => (
                    <circle
                      key={`blk-${props.index}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={Number(props.value) > 0 ? 4.5 : 0}
                      fill={chart.signal}
                      stroke={chart.surface}
                      strokeWidth={2}
                    />
                  )}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card flex flex-col">
          <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
            <h2 className="section-title">Activity</h2>
            <Link to="/app/payments" viewTransition className="flex h-8 items-center gap-1 rounded-md px-2 text-[13px] text-accent-ink hover:bg-ink/[0.05]">
              All payments <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <div className="max-h-[360px] flex-1 overflow-y-auto">
            <ActivityFeed items={feed} agents={state.agents} vendors={state.vendors} />
          </div>
        </section>
      </div>
    </div>
  );
}
