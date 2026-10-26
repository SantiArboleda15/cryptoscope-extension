import type { MacdValue } from "@cryptoscope/shared";
import { ema } from "./ema";

export function macd(
  values: readonly number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): Array<MacdValue | null> {
  const result: Array<MacdValue | null> = new Array(values.length).fill(null);
  if (fastPeriod <= 0 || slowPeriod <= 0 || signalPeriod <= 0 || values.length === 0) {
    return result;
  }

  const fast = ema(values, fastPeriod);
  const slow = ema(values, slowPeriod);

  const macdLine: Array<{ index: number; value: number }> = [];
  for (let index = 0; index < values.length; index += 1) {
    const fastValue = fast[index];
    const slowValue = slow[index];
    if (fastValue !== null && fastValue !== undefined && slowValue !== null && slowValue !== undefined) {
      macdLine.push({ index, value: fastValue - slowValue });
    }
  }

  if (macdLine.length === 0) {
    return result;
  }

  const signalLine = ema(
    macdLine.map((point) => point.value),
    signalPeriod,
  );

  for (let position = 0; position < macdLine.length; position += 1) {
    const point = macdLine[position];
    const signalValue = signalLine[position];
    if (point === undefined || signalValue === null || signalValue === undefined) {
      continue;
    }
    result[point.index] = {
      macd: point.value,
      signal: signalValue,
      histogram: point.value - signalValue,
    };
  }

  return result;
}
