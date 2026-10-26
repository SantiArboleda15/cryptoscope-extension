import type { NullableSeries } from "@cryptoscope/shared";

export function ema(values: readonly number[], period: number): NullableSeries {
  const result: NullableSeries = new Array(values.length).fill(null);
  if (period <= 0 || values.length < period) {
    return result;
  }

  let sum = 0;
  for (let index = 0; index < period; index += 1) {
    sum += values[index] ?? 0;
  }

  let previous = sum / period;
  result[period - 1] = previous;
  const multiplier = 2 / (period + 1);

  for (let index = period; index < values.length; index += 1) {
    const value = values[index];
    if (value === undefined) {
      continue;
    }
    previous = value * multiplier + previous * (1 - multiplier);
    result[index] = previous;
  }

  return result;
}

export function lastDefinedValue(series: NullableSeries): number | null {
  for (let index = series.length - 1; index >= 0; index -= 1) {
    const value = series[index];
    if (value !== null && value !== undefined) {
      return value;
    }
  }
  return null;
}
