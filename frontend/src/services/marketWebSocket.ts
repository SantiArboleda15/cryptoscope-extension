import type { Candle, MarketSnapshot, Ticker, Timeframe } from "@cryptoscope/shared";
import { fetchCandles, fetchTicker } from "./binance";
import {
  getCombinedStreamUrl,
  getStreamNames,
  klineToCandle,
  tickerMessageToTicker,
  aggTradeMessageToPrice,
  type AggTradeMessage,
  type KlineStreamMessage,
  type TickerStreamMessage,
} from "./binanceWebSocket";

const FUTURES_BASE_URL = "https://fapi.binance.com";
const REST_POLL_INTERVAL = 2000;

export function fetchLastPriceRest(symbol: string): Promise<number> {
  return fetch(`${FUTURES_BASE_URL}/fapi/v1/ticker/price?symbol=${symbol.toUpperCase()}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    })
    .then((data) => {
      const rawPrice = data?.price;
      const price = typeof rawPrice === "string" ? Number(rawPrice) : Number(rawPrice);
      if (Number.isFinite(price) && price > 0) {
        return price;
      }
      throw new Error("Invalid price data from Binance");
    })
    .catch((error) => {
      throw new Error("Failed to fetch last price from Binance: " + error.message);
    });
}

export type ConnectionState = "connected" | "connecting" | "reconnecting" | "disconnected";

export interface MarketWebSocketCallbacks {
  onSnapshotInitial?: (snapshot: MarketSnapshot) => void;
  onCandleUpdate?: (candles: Candle[], lastCandleClosed?: boolean) => void;
  onTickerUpdate?: (ticker: Ticker) => void;
  onAggPriceUpdate?: (price: number) => void;
  onConnectionStateChange?: (state: ConnectionState) => void;
  onError?: (error: string) => void;
  onLastUpdate?: (time: number) => void;
}

export interface MarketWebSocketOptions {
  symbol: string;
  timeframe: Timeframe;
  limit?: number;
  autoReconnect?: boolean;
  maxReconnectAttempts?: number;
  reconnectDelayMs?: number;
}

export class MarketWebSocketManager {
  private ws: WebSocket | null = null;
  private symbol: string;
  private callbacks: MarketWebSocketCallbacks = {};
  private timeframe: Timeframe;
  private limit: number;
  private candles: Candle[] = [];
  private ticker: Ticker | null = null;
  private lastAggPrice: number | undefined = undefined;
  private lastRestPrice: number | undefined = undefined;
  private lastRestPriceTime = 0;
  private connectionState: ConnectionState = "disconnected";
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelayMs = 1000;
  private reconnectTimer: number | null = null;
  private shouldReconnect = true;
  public destroyed = false;
  private lastCandleClosed = false;
  private restPollTimer: number | null = null;

  constructor(options: { symbol: string; timeframe: Timeframe; limit?: number; autoReconnect?: boolean; maxReconnectAttempts?: number; reconnectDelayMs?: number }) {
    this.symbol = options.symbol.toUpperCase();
    this.timeframe = options.timeframe;
    this.limit = options.limit ?? 500;
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 10;
    this.reconnectDelayMs = options.reconnectDelayMs ?? 1000;
    this.shouldReconnect = options.autoReconnect !== false;
  }

  setCallbacks(callbacks: {
    onSnapshotInitial?: (snapshot: MarketSnapshot) => void;
    onCandleUpdate?: (candles: Candle[], lastCandleClosed?: boolean) => void;
    onTickerUpdate?: (ticker: Ticker) => void;
    onAggPriceUpdate?: (price: number) => void;
    onConnectionStateChange?: (state: ConnectionState) => void;
    onError?: (error: string) => void;
    onLastUpdate?: (time: number) => void;
  }) {
    this.callbacks = callbacks;
  }

  async start(): Promise<void> {
    if (this.destroyed) return;
    this.setConnectionState("connecting");
    try {
      const [candles, ticker] = await Promise.all([
        fetchCandles(this.symbol, this.timeframe, this.limit),
        fetchTicker(this.symbol).catch(() => null),
      ]);
      this.candles = candles.slice();
      this.ticker = ticker;
      this.lastCandleClosed = true;
      const snapshot: MarketSnapshot = {
        symbol: this.symbol,
        timeframe: this.timeframe,
        candles: this.candles,
        ticker: this.ticker,
        fetchedAt: Date.now(),
        lastCandleClosed: this.lastCandleClosed,
        lastAggPrice: this.lastAggPrice,
      };
      this.callbacks.onSnapshotInitial?.(snapshot);
      this.callbacks.onLastUpdate?.(Date.now());
      // Start auto-sync polling after initial load
      this.startRestPolling();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error al cargar datos iniciales";
      this.callbacks.onError?.(message);
    }
    this.connectWebSocket();
  }

  private connectWebSocket(): void {
    if (this.destroyed) return;
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      return;
    }
    try {
      const streams = getStreamNames(this.symbol, this.timeframe);
      const url = getCombinedStreamUrl(streams);
      this.ws = new WebSocket(url);
      this.ws.onopen = () => {
        if (this.destroyed) {
          this.ws?.close();
          return;
        }
        this.reconnectAttempts = 0;
        this.setConnectionState("connected");
      };
      this.ws.onmessage = (event) => {
        if (this.destroyed) return;
        try {
          const data = JSON.parse(event.data);
          const payload = data.data ? data.data : data;
          const eventType = payload.e;
          if (eventType === "kline") {
            this.handleKline(payload as KlineStreamMessage);
          } else if (eventType === "24hrTicker" || eventType === "ticker") {
            this.handleTicker(payload as TickerStreamMessage);
          } else if (eventType === "aggTrade") {
            this.handleAggTrade(payload as AggTradeMessage);
          }
        } catch (err) {
          // Ignore parse errors
        }
      };
      this.ws.onerror = () => {
        if (this.destroyed) return;
        this.callbacks.onError?.("Error en la conexión WebSocket");
      };
      this.ws.onclose = () => {
        if (this.destroyed) return;
        this.setConnectionState("disconnected");
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          this.callbacks.onError?.("Se perdió la conexión con Binance. Intentando recuperación...");
          void this.recoverViaRest();
        }
      };
    } catch (error) {
      if (this.destroyed) return;
      this.callbacks.onError?.(error instanceof Error ? error.message : "Error al conectar WebSocket");
      if (this.shouldReconnect) {
        this.scheduleReconnect();
      }
    }
  }

  scheduleReconnect(): void {
    if (this.destroyed || this.reconnectTimer !== null) return;
    this.setConnectionState("reconnecting");
    this.reconnectAttempts += 1;
    const delay = Math.min(this.reconnectDelayMs * Math.pow(2, this.reconnectAttempts - 1), 30000);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      if (this.destroyed) return;
      this.connectWebSocket();
    }, delay);
  }

  private startRestPolling(): void {
    if (this.destroyed || this.restPollTimer !== null) return;
    this.restPollTimer = window.setTimeout(() => {
      this.restPollTimer = null;
      if (this.destroyed) return;
      this.checkRestPrice().then(() => {
        // Reschedule only if still not destroyed
        if (!this.destroyed) {
          this.startRestPolling();
        }
      });
    }, REST_POLL_INTERVAL);
  }

  public stopRestPolling(): void {
    if (this.restPollTimer !== null) {
      window.clearTimeout(this.restPollTimer);
      this.restPollTimer = null;
    }
  }

  public async checkRestPrice(): Promise<void> {
    if (this.destroyed) return;
    try {
      const restPrice = await this.fetchLastPriceFromRest();
      if (restPrice === undefined) return;
      // Only update if WebSocket hasn't provided a more recent price
      const wsPriceIsRecent = this.lastAggPrice !== undefined;
      // Update the snapshot callback if the price differs significantly
      // or if we haven't had a WebSocket price recently
      if (wsPriceIsRecent) {
        // Check if REST price is different enough to warrant update
        // (avoid thrashing when price moves minimally)
        const priceDiff = Math.abs(restPrice - this.lastAggPrice!);
        if (priceDiff > 0.5) { // 0.5 USDT threshold
          this.callbacks.onAggPriceUpdate?.(restPrice);
        }
      } else {
        // No WebSocket price available, use REST price
        this.callbacks.onAggPriceUpdate?.(restPrice);
      }
    } catch (error) {
      // Silently handle errors - will be retried on next poll cycle
    }
  }

  private async recoverViaRest(): Promise<void> {
    if (this.destroyed) return;
    try {
      const [candles, ticker] = await Promise.all([
        fetchCandles(this.symbol, this.timeframe, this.limit),
        fetchTicker(this.symbol).catch(() => this.ticker),
      ]);
      this.candles = candles.slice();
      if (ticker) this.ticker = ticker;
      this.lastCandleClosed = true;
      this.callbacks.onCandleUpdate?.(this.candles, true);
      if (this.ticker) this.callbacks.onTickerUpdate?.(this.ticker);
      this.callbacks.onLastUpdate?.(Date.now());
      this.reconnectAttempts = 0;
      if (this.shouldReconnect) {
        this.connectWebSocket();
      }
    } catch (error) {
      if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.scheduleReconnect();
      }
    }
  }

  private handleKline(msg: KlineStreamMessage): void {
    const k = msg.k;
    const candle = klineToCandle(k);
    const lastCandle = this.candles[this.candles.length - 1];
    this.lastCandleClosed = !!k.x;
    if (!lastCandle) {
      this.candles = [candle];
    } else if (lastCandle.openTime === candle.openTime) {
      this.candles = [...this.candles.slice(0, -1), candle];
    } else if (candle.openTime > lastCandle.openTime) {
      this.candles = [...this.candles, candle];
      if (this.candles.length > this.limit + 20) {
        this.candles = this.candles.slice(this.candles.length - this.limit);
      }
    } else {
      const idx = this.candles.findIndex((c) => c.openTime === candle.openTime);
      if (idx >= 0) {
        this.candles = [...this.candles];
        this.candles[idx] = candle;
      }
    }
    this.callbacks.onCandleUpdate?.(this.candles, this.lastCandleClosed);
    this.callbacks.onLastUpdate?.(Date.now());
  }

  private handleTicker(msg: TickerStreamMessage): void {
    const ticker = tickerMessageToTicker(msg, this.symbol);
    this.ticker = ticker;
    this.callbacks.onTickerUpdate?.(ticker);
    this.callbacks.onLastUpdate?.(Date.now());
  }

  private handleAggTrade(msg: AggTradeMessage): void {
    const price = aggTradeMessageToPrice(msg, this.symbol);
    this.lastAggPrice = price;
    this.callbacks.onAggPriceUpdate?.(price);
    this.callbacks.onLastUpdate?.(Date.now());
  }

  private setConnectionState(state: ConnectionState): void {
    this.connectionState = state;
    this.callbacks.onConnectionStateChange?.(state);
  }

  updateSymbol(symbol: string): void {
    if (symbol.toUpperCase() === this.symbol) return;
    this.symbol = symbol.toUpperCase();
    this.reconnectAttempts = 0;
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.onmessage = null;
      this.ws.onopen = null;
      this.ws.close();
      this.ws = null;
    }
    this.candles = [];
    this.ticker = null;
    this.lastAggPrice = undefined;
    void this.start();
  }

  updateTimeframe(timeframe: Timeframe): void {
    if (timeframe === this.timeframe) return;
    this.timeframe = timeframe;
    this.reconnectAttempts = 0;
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.onmessage = null;
      this.ws.onopen = null;
      this.ws.close();
      this.ws = null;
    }
    this.candles = [];
    this.ticker = null;
    this.lastAggPrice = undefined;
    void this.start();
  }

  getSnapshot(): MarketSnapshot | null {
    if (this.candles.length === 0 && this.ticker === null && this.lastAggPrice === undefined) return null;
    return {
      symbol: this.symbol,
      timeframe: this.timeframe,
      candles: this.candles,
      ticker: this.ticker,
      lastAggPrice: this.lastAggPrice,
      fetchedAt: Date.now(),
      lastCandleClosed: this.lastCandleClosed,
    };
  }

  destroy(): void {
    this.destroyed = true;
    this.shouldReconnect = false;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.restPollTimer !== null) {
      window.clearTimeout(this.restPollTimer);
      this.restPollTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.onmessage = null;
      this.ws.onopen = null;
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    this.callbacks = {};
  }

  private async fetchLastPriceFromRest(): Promise<number | undefined> {
    if (this.destroyed) return undefined;
    try {
      const price = await fetchLastPriceRest(this.symbol);
      const now = Date.now();
      this.lastRestPrice = price;
      this.lastRestPriceTime = now;
      return price;
    } catch (error) {
      if (!this.destroyed) {
        this.callbacks.onError?.(
          error instanceof Error ? error.message : "Error al obtener precio por REST",
        );
      }
      return undefined;
    }
  }
}