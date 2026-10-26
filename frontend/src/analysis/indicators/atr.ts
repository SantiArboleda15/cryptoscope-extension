import type { Candle, NullableSeries } from "@cryptoscope/shared";

export function atr(candles: readonly Candle[], period = 14): NullableSeries {
  const result: NullableSeries = new Array(candles.length).fill(null);
  if (period <= 0 || candles.length < period) {
    return result;
  }

  const trueRanges: number[] = new Array(candles.length).fill(0);
  for (let index = 0; index < candles.length; index += 1) {
    const candle = candles[index];
    if (candle === undefined) {
      continue;
    }
    if (index === 0) {
      trueRanges[index] = candle.high - candle.low;
      continue;
    }
    const previous = candles[index - 1];
    const previousClose = previous?.close ?? candle.close;
    trueRanges[index] = Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - previousClose),
      Math.abs(candle.low - previousClose),
    );
  }

  let sum = 0;
  for (let index = 0; index < period; index += 1) {
    sum += trueRanges[index] ?? 0;
  }
  let previous = sum / period;
  result[period - 1] = previous;

  for (let index = period; index < candles.length; index += 1) {
    const trueRange = trueRanges[index] ?? 0;
    previous = (previous * (period - 1) + trueRange) / period;
    result[index] = previous;
  }

  return result;
}
