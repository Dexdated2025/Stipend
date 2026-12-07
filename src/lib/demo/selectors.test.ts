import { describe, expect, it } from "vitest";
import { createSeedState } from "./seed";
import { RULE_ORDER, dailySeries, kpis, ruleTally } from "./selectors";
import { cellsFromPayment } from "../../components/ui/CheckStrip";

describe("ruleTally", () => {
  const now = new Date();
  const state = createSeedState(now);
  const tally = ruleTally(state, now);

  it("lists all eight checks in engine order", () => {
    expect(tally.map((t) => t.rule)).toEqual(RULE_ORDER);
  });

  it("counts every blocked payment of the last 30 days once", () => {
    const blocked = tally.filter((t) => t.rule !== "approval_threshold").reduce((s, t) => s + t.count, 0);
    expect(blocked).toBe(kpis(state, now).blocked30);
  });

  it("puts the stopped dollars in the daily series", () => {
    const stopped = dailySeries(state, now).reduce((s, d) => s + d.stopped, 0);
    expect(stopped).toBeCloseTo(kpis(state, now).stopped30, 0);
  });
});

describe("cellsFromPayment", () => {
  it("passes all eight for an approved payment", () => {
    expect(cellsFromPayment({ status: "approved" })).toEqual(Array(8).fill("pass"));
  });

  it("fails at the rule that blocked, and leaves the rest unrun", () => {
    expect(cellsFromPayment({ status: "blocked", rule: "per_tx_cap" })).toEqual(["pass", "pass", "fail", "idle", "idle", "idle", "idle", "idle"]);
  });

  it("holds at the approval threshold for a held payment", () => {
    expect(cellsFromPayment({ status: "pending", rule: "approval_threshold" })).toEqual(["pass", "pass", "pass", "pass", "pass", "pass", "hold", "idle"]);
  });
});
