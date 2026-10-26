export type NullableSeries = Array<number | null>;

export interface MacdValue {
  macd: number;
  signal: number;
  histogram: number;
}

export interface IndicatorSet {
  emaFast: NullableSeries;
  emaSlow: NullableSeries;
  emaTrend: NullableSeries;
  rsi: NullableSeries;
  macd: Array<MacdValue | null>;
  atr: NullableSeries;
}

export interface IndicatorConfig {
  emaFastPeriod: number;
  emaSlowPeriod: number;
  emaTrendPeriod: number;
  rsiPeriod: number;
  macdFastPeriod: number;
  macdSlowPeriod: number;
  macdSignalPeriod: number;
  atrPeriod: number;
}

export const DEFAULT_INDICATOR_CONFIG: IndicatorConfig = {
  emaFastPeriod: 20,
  emaSlowPeriod: 50,
  emaTrendPeriod: 200,
  rsiPeriod: 14,
  macdFastPeriod: 12,
  macdSlowPeriod: 26,
  macdSignalPeriod: 9,
  atrPeriod: 14,
};
