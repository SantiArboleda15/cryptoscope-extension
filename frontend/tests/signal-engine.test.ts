import { describe, expect, it } from "vitest";
import { DEFAULT_RISK_SETTINGS } from "@cryptoscope/shared";
import { evaluateSignal } from "../src/analysis";
import { createCandles } from "./helpers";

describe("evaluateSignal", () => {
  it("emits LONG for a sustained bullish trend", () => {
    const candles = createCandles({ count: 320, startPrice: 100, step: 2, range: 1 });
    const signal = evaluateSignal(candles, DEFAULT_RISK_SETTINGS, "15m");

    expect(signal.direction).toBe("LONG");
    expect(signal.confidence).toBeGreaterThan(0);
    expect(signal.plan).not.toBeNull();
    expect(signal.plan?.entry).toBe(candles[candles.length - 1]?.close);
    expect(signal.plan?.stopLoss).toBeLessThan(signal.price);
    expect(signal.plan?.takeProfit).toBeGreaterThan(signal.price);
  });

  it("emits SHORT for a sustained bearish trend", () => {
    const candles = createCandles({ count: 320, startPrice: 500, step: -1, range: 0.5 });
    const signal = evaluateSignal(candles, DEFAULT_RISK_SETTINGS, "15m");

    expect(signal.direction).toBe("SHORT");
    expect(signal.plan).not.toBeNull();
    expect(signal.plan?.stopLoss).toBeGreaterThan(signal.price);
    expect(signal.plan?.takeProfit).toBeLessThan(signal.price);
  });

  it("emits WAIT for a flat market", () => {
    const candles = createCandles({ count: 320, startPrice: 100, step: 0, range: 0.5 });
    const signal = evaluateSignal(candles, DEFAULT_RISK_SETTINGS, "15m");

    expect(signal.direction).toBe("WAIT");
    expect(signal.plan).toBeNull();
    expect(signal.context.trend).toBe("RANGE");
  });

  it("waits when there are not enough candles", () => {
    const candles = createCandles({ count: 10, startPrice: 100, step: 1 });
    const signal = evaluateSignal(candles, DEFAULT_RISK_SETTINGS, "15m");

    expect(signal.direction).toBe("WAIT");
    expect(signal.plan).toBeNull();
  });
});
