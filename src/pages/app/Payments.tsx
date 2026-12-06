import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl";
import { PageHeader, PaymentLedger } from "@/components/app/Shared";
import { useDemo } from "@/lib/demo/store";
import type { PaymentStatus } from "@/lib/demo/types";
import { usd } from "@/lib/utils";

const STATUS_TABS: Array<{ value: "all" | PaymentStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Held" },
  { value: "blocked", label: "Blocked" },
  { value: "rejected", label: "Rejected" },
];

const RANGES = [
  { value: "1", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "all", label: "All time" },
];

export default function Payments() {
  const { state, resolvePending } = useDemo();
  const [params, setParams] = useSearchParams();

  const status = (params.get("status") ?? "all") as "all" | PaymentStatus;
  const agent = params.get("agent") ?? "all";
  const vendor = params.get("vendor") ?? "all";
  const range = params.get("range") ?? "30";

  const update = (key: string, value: string, fallback: string) => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const from =
      range === "all"
        ? 0
        : range === "1"
          ? startOfToday.getTime()
          : now.getTime() - Number(range) * 24 * 60 * 60 * 1000;
    return state.payments
      .filter(
        (p) =>
          (status === "all" || p.status === status) &&
          (agent === "all" || p.agentId === agent) &&
          (vendor === "all" || p.vendorId === vendor) &&
          new Date(p.createdAt).getTime() >= from,
      )
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [state.payments, status, agent, vendor, range]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: state.payments.length };
    state.payments.forEach((p) => (c[p.status] = (c[p.status] ?? 0) + 1));
    return c;
  }, [state.payments]);

  const approvedTotal = filtered
    .filter((p) => p.status === "approved")
    .reduce((s, p) => s + p.amount, 0);
  const stoppedTotal = filtered
    .filter((p) => p.status === "blocked")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <PageHeader
        title="Payments"
        lead={`${state.payments.length} payments, each with its eight checks. ${counts.pending ?? 0} held for approval.`}
      />

      <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-1">
        <div className="w-max">
          <SegmentedControl
            label="Filter by status"
            value={status}
            onChange={(v) => update("status", v, "all")}
            size="lg"
          >
            {STATUS_TABS.map((t) => (
              <SegmentedControlItem
                key={t.value}
                value={t.value}
                label={`${t.label} ${counts[t.value] ?? 0}`}
              />
            ))}
          </SegmentedControl>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4 border-b border-ink/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex">
          <select
            className="field lg:w-48"
            value={agent}
            onChange={(e) => update("agent", e.target.value, "all")}
            aria-label="Filter by agent"
          >
            <option value="all">All agents</option>
            {state.agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select
            className="field lg:w-52"
            value={vendor}
            onChange={(e) => update("vendor", e.target.value, "all")}
            aria-label="Filter by vendor"
          >
            <option value="all">All vendors</option>
            {state.vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <select
            className="field lg:w-44"
            value={range}
            onChange={(e) => update("range", e.target.value, "30")}
            aria-label="Date range"
          >
            {RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <dl className="flex gap-8 text-[14px]">
          <div>
            <dt className="text-muted">Shown</dt>
            <dd className="font-mono text-[17px] text-ink num">
              {filtered.length}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Approved</dt>
            <dd className="font-mono text-[17px] text-ink num">
              {usd(approvedTotal)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Stopped</dt>
            <dd className="font-mono text-[17px] text-signal-ink num">
              {usd(stoppedTotal)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-8">
        <PaymentLedger
          payments={filtered}
          agents={state.agents}
          vendors={state.vendors}
          onResolve={resolvePending}
        />
      </div>
    </div>
  );
}
