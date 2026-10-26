import type { Candle, MarketSnapshot, Ticker, Timeframe } from "@cryptoscope/shared";

const FUTURES_BASE_URL = "https://fapi.binance.com";
const DEFAULT_LIMIT = 500;

export class MarketDataError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "MarketDataError";
  }
}

function toFiniteNumber(value: unknown, field: string): number {
  const parsed = typeof value === "string" ? Number(value) : value;
  if (typeof parsed !== "number" || !Number.isFinite(parsed)) {
    throw new MarketDataError(`Binance devolvió un valor inválido para ${field}.`);
  }
  return parsed;
}

function parseKline(raw: unknown): Candle {
  if (!Array.isArray(raw) || raw.length < 7) {
    throw new MarketDataError("Binance devolvió una vela con formato inválido.");
  }
  return {
    openTime: toFiniteNumber(raw[0], "openTime"),
    open: toFiniteNumber(raw[1], "open"),
    high: toFiniteNumber(raw[2], "high"),
    low: toFiniteNumber(raw[3], "low"),
    close: toFiniteNumber(raw[4], "close"),
    volume: toFiniteNumber(raw[5], "volume"),
    closeTime: toFiniteNumber(raw[6], "closeTime"),
  };
}

function parseTicker(raw: unknown, symbol: string): Ticker {
  if (typeof raw !== "object" || raw === null) {
    throw new MarketDataError("Binance devolvió un ticker con formato inválido.");
  }
  const record = raw as Record<string, unknown>;
  return {
    symbol,
    lastPrice: toFiniteNumber(record.lastPrice, "lastPrice"),
    priceChangePercent: toFiniteNumber(record.priceChangePercent, "priceChangePercent"),
    highPrice: toFiniteNumber(record.highPrice, "highPrice"),
    lowPrice: toFiniteNumber(record.lowPrice, "lowPrice"),
    quoteVolume: toFiniteNumber(record.quoteVolume, "quoteVolume"),
  };
}

async function requestJson(path: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${FUTURES_BASE_URL}${path}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new MarketDataError(
      "No se pudo conectar con Binance Futures. Revisa tu conexión e inténtalo de nuevo.",
    );
  }

  if (!response.ok) {
    throw new MarketDataError(
      `Binance Futures respondió con estado ${response.status}.`,
      response.status,
    );
  }

  try {
    return (await response.json()) as unknown;
  } catch {
    throw new MarketDataError("No se pudo interpretar la respuesta de Binance Futures.");
  }
}

export async function fetchCandles(
  symbol: string,
  timeframe: Timeframe,
  limit = DEFAULT_LIMIT,
  signal?: AbortSignal,
): Promise<Candle[]> {
  const params = new URLSearchParams({
    symbol: symbol.toUpperCase(),
    interval: timeframe,
    limit: String(Math.min(Math.max(limit, 30), 1500)),
  });
  const payload = await requestJson(`/fapi/v1/klines?${params.toString()}`, signal);
  if (!Array.isArray(payload)) {
    throw new MarketDataError("Binance Futures devolvió una lista de velas inválida.");
  }
  return payload.map(parseKline);
}

export async function fetchTicker(
  symbol: string,
  signal?: AbortSignal,
): Promise<Ticker> {
  const params = new URLSearchParams({ symbol: symbol.toUpperCase() });
  const payload = await requestJson(`/fapi/v1/ticker/24hr?${params.toString()}`, signal);
  return parseTicker(payload, symbol.toUpperCase());
}

export async function fetchMarketSnapshot(
  symbol: string,
  timeframe: Timeframe,
  limit = DEFAULT_LIMIT,
  signal?: AbortSignal,
): Promise<MarketSnapshot> {
  const normalizedSymbol = symbol.toUpperCase();
  const [candles, ticker] = await Promise.all([
    fetchCandles(normalizedSymbol, timeframe, limit, signal),
    fetchTicker(normalizedSymbol, signal).catch(() => null),
  ]);

  if (candles.length === 0) {
    throw new MarketDataError(`No hay velas disponibles para ${normalizedSymbol}.`);
  }

  return {
    symbol: normalizedSymbol,
    timeframe,
    candles,
    ticker,
    fetchedAt: Date.now(),
  };
}
