import { describe, it, expect } from "vitest";
import { generateMarketAnalysis } from "../src/analysis/marketAnalysisEngine";
import { evaluateMarketContext } from "../src/analysis/context";
import type { IndicatorSet } from "@cryptoscope/shared";
import { createCandles } from "./helpers";

describe("consistencia de tendencia", () => {
  it("la tendencia del análisis coincide con el contexto de mercado", () => {
    const candles = createCandles({ count: 30, step: 1 });
    const indicators: IndicatorSet = {
      emaFast: candles.map(() => 101),
      emaSlow: candles.map(() => 100),
      emaTrend: candles.map(() => 99),
      rsi: candles.map(() => 50),
      macd: candles.map(() => ({ macd: 1, signal: 0.5, histogram: 0.5 })),
      atr: candles.map(() => 1),
    };
    const analysis = generateMarketAnalysis("BTCUSDT", "15m", candles, indicators, null);
    const context = evaluateMarketContext(candles, indicators);
    expect(analysis.trend).toBe(context.trend);
  });

  it("señales mixtas (EMA bajista pero precio sobre EMA 200) se clasifican como RANGE", () => {
    const candles = createCandles({ count: 5, step: 0, startPrice: 100 });
    candles[candles.length - 1]!.close = 100;
    const indicators: IndicatorSet = {
      emaFast: Array(5).fill(90),
      emaSlow: Array(5).fill(100),
      emaTrend: Array(5).fill(95),
      rsi: Array(5).fill(50),
      macd: Array(5).fill({ macd: -1, signal: 0, histogram: -1 }),
      atr: Array(5).fill(1),
    };
    const analysis = generateMarketAnalysis("BTCUSDT", "15m", candles, indicators, null);
    expect(analysis.trend).toBe("RANGE");
  });

  it("tendencia bajista consistente cuando EMA rápida < lenta y precio < EMA 200", () => {
    const candles = createCandles({ count: 5, step: -1, startPrice: 100 });
    const indicators: IndicatorSet = {
      emaFast: Array(5).fill(90),
      emaSlow: Array(5).fill(100),
      emaTrend: Array(5).fill(105),
      rsi: Array(5).fill(40),
      macd: Array(5).fill({ macd: -1, signal: 0, histogram: -1 }),
      atr: Array(5).fill(1),
    };
    const analysis = generateMarketAnalysis("BTCUSDT", "15m", candles, indicators, null);
    const context = evaluateMarketContext(candles, indicators);
    expect(analysis.trend).toBe("BEARISH");
    expect(analysis.trend).toBe(context.trend);
  });

  it("actualiza símbolo y temporalidad sin mezclar datos", () => {
    const candles = createCandles({ count: 30, step: 1 });
    const indicators: IndicatorSet = {
      emaFast: candles.map(() => 101),
      emaSlow: candles.map(() => 100),
      emaTrend: candles.map(() => 99),
      rsi: candles.map(() => 50),
      macd: candles.map(() => ({ macd: 1, signal: 0.5, histogram: 0.5 })),
      atr: candles.map(() => 1),
    };
    const a = generateMarketAnalysis("ETHUSDT", "1h", candles, indicators, null);
    expect(a.symbol).toBe("ETHUSDT");
    expect(a.timeframe).toBe("1h");
  });
});