import { describe, expect, it } from "vitest";
import { atr, ema, macd, rsi } from "../src/analysis";
import { createCandles } from "./helpers";

describe("ema", () => {
  it("seeds with the SMA and applies the smoothing multiplier", () => {
    const result = ema([1, 2, 3, 4, 5], 3);
    expect(result).toEqual([null, null, 2, 3, 4]);
  });

  it("returns nulls when there is not enough data", () => {
    expect(ema([1, 2], 3)).toEqual([null, null]);
  });
});

describe("rsi", () => {
  it("returns 100 for an unbroken series of gains", () => {
    const values = Array.from({ length: 20 }, (_, index) => 100 + index);
    const result = rsi(values, 14);
    expect(result[14]).toBe(100);
    expect(result[19]).toBe(100);
  });

  it("returns 50 for a flat series", () => {
    const values = new Array<number>(20).fill(100);
    const result = rsi(values, 14);
    expect(result[14]).toBe(50);
    expect(result[19]).toBe(50);
  });
});

describe("atr", () => {
  it("averages true ranges with Wilder smoothing", () => {
    const candles = createCandles({ count: 10, step: 0, range: 1 });
    const result = atr(candles, 3);
    expect(result[2]).toBeCloseTo(2, 8);
    expect(result[9]).toBeCloseTo(2, 8);
  });
});

describe("macd", () => {
  it("produces a positive MACD line for an accelerating market", () => {
    const values = Array.from({ length: 80 }, (_, index) => 100 * 1.02 ** index);
    const result = macd(values, 12, 26, 9);
    const last = result[result.length - 1];
    expect(last).not.toBeNull();
    expect(last?.macd).toBeGreaterThan(0);
  });
});
