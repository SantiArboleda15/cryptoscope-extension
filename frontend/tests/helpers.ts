import type { Candle } from "@cryptoscope/shared";

interface CandleSeriesOptions {
  count: number;
  startPrice?: number;
  step?: number;
  range?: number;
  startTime?: number;
  intervalMs?: number;
}

export function createCandles({
  count,
  startPrice = 100,
  step = 1,
  range = 0.5,
  startTime = 1_700_000_000_000,
  intervalMs = 60_000,
}: CandleSeriesOptions): Candle[] {
  const candles: Candle[] = [];
  let price = startPrice;

  for (let index = 0; index < count; index += 1) {
    const open = price;
    const close = price + step;
    candles.push({
      openTime: startTime + index * intervalMs,
      open,
      high: Math.max(open, close) + range,
      low: Math.min(open, close) - range,
      close,
      volume: 100 + index,
      closeTime: startTime + index * intervalMs + intervalMs - 1,
    });
    price = close;
  }

  return candles;
}
