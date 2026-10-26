import { describe, expect, it } from "vitest";
import { DEFAULT_RISK_SETTINGS } from "@cryptoscope/shared";
import { buildTradePlan, calculateRiskReward } from "../src/analysis";

const risk = {
  ...DEFAULT_RISK_SETTINGS,
  accountCapital: 1000,
  riskPercent: 1,
  riskRewardRatio: 2,
  atrStopMultiplier: 1.5,
};

describe("buildTradePlan", () => {
  it("builds a long plan with ATR-based stop and configured reward", () => {
    const plan = buildTradePlan({ direction: "LONG", entry: 100, atr: 2, risk });

    expect(plan).not.toBeNull();
    expect(plan?.stopLoss).toBeCloseTo(97, 8);
    expect(plan?.takeProfit).toBeCloseTo(106, 8);
    expect(plan?.riskAmount).toBeCloseTo(10, 8);
    expect(plan?.positionSize).toBeCloseTo(10 / 3, 8);
    expect(plan?.riskRewardRatio).toBeCloseTo(2, 8);
  });

  it("builds a short plan in the opposite direction", () => {
    const plan = buildTradePlan({ direction: "SHORT", entry: 100, atr: 2, risk });

    expect(plan?.stopLoss).toBeCloseTo(103, 8);
    expect(plan?.takeProfit).toBeCloseTo(94, 8);
  });

  it("rejects an invalid entry price", () => {
    expect(buildTradePlan({ direction: "LONG", entry: 0, atr: 2, risk })).toBeNull();
  });
});

describe("calculateRiskReward", () => {
  it("computes the reward to risk ratio", () => {
    expect(calculateRiskReward(100, 95, 115)).toBeCloseTo(3, 8);
  });

  it("returns zero when risk distance is zero", () => {
    expect(calculateRiskReward(100, 100, 120)).toBe(0);
  });
});
