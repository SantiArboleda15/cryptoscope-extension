import type { Candle, Ticker, Timeframe } from "@cryptoscope/shared";

export type ConnectionState = "connected" | "connecting" | "reconnecting" | "disconnected";

export interface AggTradeMessage {
  e: string;
  E: number;
  s: string;
  t: number;
  q: number;
  Q: number;
  b: number;
  B: number;
  p: string;
  P: string;
  q_agg: number;
  Q_agg: number;
  m: boolean;
  M: boolean;
  mts: number;
}

export interface KlineStreamMessage {
  e: string;
  E: number;
  s: string;
  k: {
    t: number;
    T: number;
    i: Timeframe;
    s: string;
    o: string;
    c: string;
    h: string;
    l: string;
    v: string;
    n: number;
    x: boolean;
    q: string;
    V: string;
    Q: string;
    B: string;
  };
}

export interface TickerStreamMessage {
  e: string;
  E: number;
  s: string;
  p: string;
  P: string;
  w: string;
  c: string;
  Q: string;
  o: string;
  h: string;
  l: string;
  v: string;
  q: string;
  O: number;
  C: number;
  F: number;
  L: number;
  n: number;
}

function parseNumber(value: string): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function klineToCandle(k: KlineStreamMessage["k"]): Candle {
  return {
    openTime: k.t,
    open: parseNumber(k.o),
    high: parseNumber(k.h),
    low: parseNumber(k.l),
    close: parseNumber(k.c),
    volume: parseNumber(k.v),
    closeTime: k.T,
  };
}

export function tickerMessageToTicker(msg: TickerStreamMessage, symbol: string): Ticker {
  return {
    symbol: symbol.toUpperCase(),
    lastPrice: parseNumber(msg.c),
    priceChangePercent: parseNumber(msg.P),
    highPrice: parseNumber(msg.h),
    lowPrice: parseNumber(msg.l),
    quoteVolume: parseNumber(msg.q),
  };
}

export function aggTradeMessageToPrice(msg: AggTradeMessage, symbol: string): number {
  return parseNumber(msg.p);
}

export function getStreamNames(symbol: string, timeframe: Timeframe): string[] {
  const sym = symbol.toLowerCase();
  return [
    sym + "@kline_" + timeframe,
    sym + "@ticker",
    sym + "@aggTrade",
  ];
}

export function getCombinedStreamUrl(streams: string[]): string {
  if (streams.length === 0) {
    throw new Error("No streams provided");
  }
  if (streams.length === 1) {
    return "wss://fstream.binance.com/ws/" + streams[0];
  }
  const joined = streams.join("/");
  return "wss://fstream.binance.com/stream?streams=" + joined;
}