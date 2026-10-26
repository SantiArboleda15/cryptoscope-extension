import type {
  Candle,
  IndicatorSet,
  MarketContext,
  TrendDirection,
  VolatilityLevel,
} from "@cryptoscope/shared";

function priceChangePercent(
  candles: readonly Candle[],
  index: number,
  lookback = 10,
): number | null {
  const current = candles[index];
  const previous = candles[Math.max(0, index - lookback)];
  if (current === undefined || previous === undefined || previous.close === 0) {
    return null;
  }
  return ((current.close - previous.close) / previous.close) * 100;
}

function resolveTrend(
  close: number,
  emaFast: number | null,
  emaSlow: number | null,
  emaTrend: number | null,
): TrendDirection {
  if (emaFast !== null && emaSlow !== null) {
    if (emaFast > emaSlow && (emaTrend === null || close > emaTrend)) {
      return "BULLISH";
    }
    if (emaFast < emaSlow && (emaTrend === null || close < emaTrend)) {
      return "BEARISH";
    }
    return "RANGE";
  }

  if (emaTrend !== null) {
    if (close > emaTrend) {
      return "BULLISH";
    }
    if (close < emaTrend) {
      return "BEARISH";
    }
  }

  return "RANGE";
}

function resolveVolatility(atrPercent: number | null): VolatilityLevel {
  if (atrPercent === null) {
    return "NORMAL";
  }
  if (atrPercent < 0.5) {
    return "LOW";
  }
  if (atrPercent > 2.5) {
    return "HIGH";
  }
  return "NORMAL";
}

function buildSummary(trend: TrendDirection, volatility: VolatilityLevel): string {
  const trendText =
    trend === "BULLISH"
      ? "Tendencia alcista"
      : trend === "BEARISH"
        ? "Tendencia bajista"
        : "Mercado lateral";
  const volatilityText =
    volatility === "HIGH"
      ? "volatilidad alta"
      : volatility === "LOW"
        ? "volatilidad baja"
        : "volatilidad normal";
  return `${trendText} con ${volatilityText}.`;
}

export function evaluateMarketContext(
  candles: readonly Candle[],
  indicators: IndicatorSet,
  index = candles.length - 1,
): MarketContext {
  const candle = candles[index];
  if (candle === undefined) {
    throw new Error("No hay velas suficientes para evaluar el contexto de mercado.");
  }

  const close = candle.close;
  const emaFast = indicators.emaFast[index] ?? null;
  const emaSlow = indicators.emaSlow[index] ?? null;
  const emaTrend = indicators.emaTrend[index] ?? null;
  const rsiValue = indicators.rsi[index] ?? null;
  const atrValue = indicators.atr[index] ?? null;
  const atrPercent = atrValue !== null && close > 0 ? (atrValue / close) * 100 : null;
  const trend = resolveTrend(close, emaFast, emaSlow, emaTrend);
  const volatility = resolveVolatility(atrPercent);

  return {
    trend,
    volatility,
    rsi: rsiValue,
    atrPercent,
    emaFast,
    emaSlow,
    emaTrend,
    priceChangePercent: priceChangePercent(candles, index),
    summary: buildSummary(trend, volatility),
  };
}
