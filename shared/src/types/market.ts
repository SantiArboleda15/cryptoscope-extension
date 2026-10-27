export const TIMEFRAMES = ["1m", "5m", "15m", "1h", "4h", "1d"] as const;

export type Timeframe = (typeof TIMEFRAMES)[number];

export const DEFAULT_SYMBOL = "BTCUSDT";

export const DEFAULT_WATCHLIST = [
  "BTCUSDT",
  "ETHUSDT",
  "SOLUSDT",
  "BNBUSDT",
  "XRPUSDT",
] as const;

export interface Candle {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}

export interface Ticker {
  symbol: string;
  lastPrice: number;
  priceChangePercent: number;
  highPrice: number;
  lowPrice: number;
  quoteVolume: number;
}

export interface MarketSnapshot {
  symbol: string;
  timeframe: Timeframe;
  candles: Candle[];
  ticker: Ticker | null;
  fetchedAt: number;
  lastCandleClosed?: boolean;
  lastAggPrice?: number;
}

export interface MarketDataRequest {
  symbol: string;
  timeframe: Timeframe;
  limit?: number;
}

export function isTimeframe(value: string): value is Timeframe {
  return (TIMEFRAMES as readonly string[]).includes(value);
}