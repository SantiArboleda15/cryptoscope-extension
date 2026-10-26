import {
  DEFAULT_INDICATOR_CONFIG,
  type Candle,
  type IndicatorConfig,
  type IndicatorSet,
} from "@cryptoscope/shared";
import { atr } from "./atr";
import { ema } from "./ema";
import { macd } from "./macd";
import { rsi } from "./rsi";

export { atr, ema, macd, rsi };
export { lastDefinedValue } from "./ema";

export function computeIndicators(
  candles: readonly Candle[],
  config: IndicatorConfig = DEFAULT_INDICATOR_CONFIG,
): IndicatorSet {
  const closes = candles.map((candle) => candle.close);
  return {
    emaFast: ema(closes, config.emaFastPeriod),
    emaSlow: ema(closes, config.emaSlowPeriod),
    emaTrend: ema(closes, config.emaTrendPeriod),
    rsi: rsi(closes, config.rsiPeriod),
    macd: macd(
      closes,
      config.macdFastPeriod,
      config.macdSlowPeriod,
      config.macdSignalPeriod,
    ),
    atr: atr(candles, config.atrPeriod),
  };
}
