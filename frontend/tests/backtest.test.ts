import { describe, expect, it } from "vitest";
import { runBacktest } from "../src/analysis";
import { createCandles } from "./helpers";

describe("runBacktest", () => {
  it("returns an empty result without candles", () => {
    const result = runBacktest([], "15m");
    expect(result.totalTrades).toBe(0);
    expect(result.finalCapital).toBe(result.parameters.initialCapital);
  });

  it("simulates profitable long trades on a rising market", () => {
    const candles = createCandles({ count: 420, startPrice: 100, step: 6, range: 1 });
    const result = runBacktest(candles, "15m", {
      initialCapital: 1000,
      riskPercent: 1,
      riskRewardRatio: 2,
      minConfidence: 60,
    });

    expect(result.totalTrades).toBeGreaterThan(0);
    expect(result.wins).toBeGreaterThan(0);
    expect(result.finalCapital).toBeGreaterThan(1000);
    expect(result.trades.every((trade) => trade.direction === "LONG")).toBe(true);
  });

  it("simulates short trades on a falling market", () => {
    const candles = createCandles({ count: 420, startPrice: 5000, step: -6, range: 1 });
    const result = runBacktest(candles, "15m", {
      initialCapital: 1000,
      riskPercent: 1,
      riskRewardRatio: 2,
      minConfidence: 60,
    });

    expect(result.totalTrades).toBeGreaterThan(0);
    expect(result.trades.every((trade) => trade.direction === "SHORT")).toBe(true);
    expect(result.finalCapital).toBeGreaterThan(1000);
  });

  it("never reports a negative max drawdown", () => {
    const candles = createCandles({ count: 420, startPrice: 100, step: 4, range: 1 });
    const result = runBacktest(candles, "15m");
    expect(result.maxDrawdownPercent).toBeGreaterThanOrEqual(0);
    expect(result.totalTrades).toBe(result.wins + result.losses);
  });
});
