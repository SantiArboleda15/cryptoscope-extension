import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  Candle,
  IndicatorSet,
  MarketSnapshot,
  RiskSettings,
  Timeframe,
  TradeSignal,
} from "@cryptoscope/shared";
import { computeIndicators, evaluateSignalAt } from "../analysis";
import { MarketWebSocketManager, type ConnectionState } from "../services/marketWebSocket";

interface UseMarketDataResult {
  snapshot: MarketSnapshot | null;
  indicators: IndicatorSet | null;
  signal: TradeSignal | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastUpdated: number | null;
  refresh: () => void;
  connectionState: ConnectionState;
  isLive: boolean;
  lastCandleClosed?: boolean;
  lastAggPrice?: number | undefined;
  lastRestPrice?: number | undefined;
  lastWsMessageTime?: number | undefined;
}

export function useMarketData(
  symbol: string,
  timeframe: Timeframe,
  risk: RiskSettings,
  autoRefreshSeconds: number,
): UseMarketDataResult {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>("disconnected");
  const [lastCandleClosed, setLastCandleClosed] = useState<boolean | undefined>(undefined);
  const [lastAggPrice, setLastAggPrice] = useState<number | undefined>(undefined);
  const [lastRestPrice, setLastRestPrice] = useState<number | undefined>(undefined);
  const [lastWsMessageTime, setLastWsMessageTime] = useState<number | undefined>(undefined);
  const managerRef = useRef<MarketWebSocketManager | null>(null);
  const initialSnapshotRef = useRef<MarketSnapshot | null>(null);
  const restPollRef = useRef<number | null>(null);

  useEffect(() => {
    setSnapshot(null);
    setLastUpdated(null);
    setLoading(true);
    setError(null);
    setConnectionState("connecting");
    setLastCandleClosed(undefined);
    setLastAggPrice(undefined);
    initialSnapshotRef.current = null;

    const manager = new MarketWebSocketManager({
      symbol,
      timeframe,
      limit: 500,
      autoReconnect: true,
      maxReconnectAttempts: 10,
      reconnectDelayMs: 1000,
    });

    managerRef.current = manager;

    manager.setCallbacks({
      onSnapshotInitial: (initialSnapshot) => {
        initialSnapshotRef.current = initialSnapshot;
        setSnapshot(initialSnapshot);
        setLoading(false);
        setError(null);
        setLastUpdated(Date.now());
        setLastCandleClosed(initialSnapshot.lastCandleClosed);
        if (initialSnapshot.lastAggPrice !== undefined) {
          setLastAggPrice(initialSnapshot.lastAggPrice);
        }
      },
      onCandleUpdate: (candles: Candle[], closed) => {
        setSnapshot((prev) => {
          const base: MarketSnapshot = {
            symbol: symbol.toUpperCase(),
            timeframe,
            candles,
            ticker: null,
            lastAggPrice: initialSnapshotRef.current?.lastAggPrice,
            fetchedAt: Date.now(),
          };
          return {
            ...base,
            lastCandleClosed: closed,
          };
        });
        setLastUpdated(Date.now());
        setLoading(false);
        if (closed !== undefined) {
          setLastCandleClosed(closed);
        }
      },
      onTickerUpdate: (ticker) => {
        setSnapshot((prev) => {
          const base: MarketSnapshot = {
            symbol: symbol.toUpperCase(),
            timeframe,
            candles: [],
            ticker,
            lastAggPrice: initialSnapshotRef.current?.lastAggPrice,
            fetchedAt: Date.now(),
          };
          return {
            ...base,
          };
        });
        setLastUpdated(Date.now());
      },
      onAggPriceUpdate: (price: number) => {
        setLastAggPrice(price);
        setLastWsMessageTime(Date.now());
        setSnapshot((prev) => {
          if (prev === null) {
            return {
              symbol: symbol.toUpperCase(),
              timeframe,
              candles: [],
              ticker: null,
              lastAggPrice: price,
              fetchedAt: Date.now(),
            };
          }
          return {
            ...prev,
            lastAggPrice: price,
          };
        });
        setLastUpdated(Date.now());
      },
      onConnectionStateChange: (state) => {
        setConnectionState(state);
      },
      onError: (errMsg) => {
        setError(errMsg);
      },
      onLastUpdate: (time) => {
        setLastUpdated(time);
        setLastWsMessageTime(time);
      },
    });

    void manager.start();

    return () => {
      manager.destroy();
      managerRef.current = null;
      if (restPollRef.current !== null) {
        window.clearTimeout(restPollRef.current);
        restPollRef.current = null;
      }
    };
  }, [symbol, timeframe]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    if (managerRef.current) {
      managerRef.current.destroy();
    }
    setSnapshot(null);
    setLoading(true);
    setError(null);
    setConnectionState("connecting");
    setLastAggPrice(undefined);
    initialSnapshotRef.current = null;
    if (restPollRef.current !== null) {
      window.clearTimeout(restPollRef.current);
      restPollRef.current = null;
    }
    const manager = new MarketWebSocketManager({
      symbol,
      timeframe,
      limit: 500,
      autoReconnect: true,
      maxReconnectAttempts: 10,
      reconnectDelayMs: 1000,
    });
    managerRef.current = manager;
    manager.setCallbacks({
      onSnapshotInitial: (initialSnapshot) => {
        initialSnapshotRef.current = initialSnapshot;
        setSnapshot(initialSnapshot);
        setLoading(false);
        setError(null);
        setLastUpdated(Date.now());
        setLastCandleClosed(initialSnapshot.lastCandleClosed);
        if (initialSnapshot.lastAggPrice !== undefined) {
          setLastAggPrice(initialSnapshot.lastAggPrice);
        }
        setRefreshing(false);
      },
      onCandleUpdate: (candles: Candle[], closed) => {
        setSnapshot((prev) => {
          const base: MarketSnapshot = {
            symbol: symbol.toUpperCase(),
            timeframe,
            candles,
            ticker: null,
            lastAggPrice: initialSnapshotRef.current?.lastAggPrice,
            fetchedAt: Date.now(),
          };
          return {
            ...base,
            lastCandleClosed: closed,
          };
        });
        setLastUpdated(Date.now());
        setLoading(false);
        setRefreshing(false);
        if (closed !== undefined) {
          setLastCandleClosed(closed);
        }
      },
      onTickerUpdate: (ticker) => {
        setSnapshot((prev) => {
          const base: MarketSnapshot = {
            symbol: symbol.toUpperCase(),
            timeframe,
            candles: [],
            ticker,
            lastAggPrice: initialSnapshotRef.current?.lastAggPrice,
            fetchedAt: Date.now(),
          };
          return {
            ...base,
          };
        });
        setLastUpdated(Date.now());
        setRefreshing(false);
      },
      onAggPriceUpdate: (price: number) => {
        setLastAggPrice(price);
        setSnapshot((prev) => {
          if (prev === null) {
            return {
              symbol: symbol.toUpperCase(),
              timeframe,
              candles: [],
              ticker: null,
              lastAggPrice: price,
              fetchedAt: Date.now(),
            };
          }
          return {
            ...prev,
            lastAggPrice: price,
          };
        });
        setLastUpdated(Date.now());
        setRefreshing(false);
      },
      onConnectionStateChange: (state) => {
        setConnectionState(state);
      },
      onError: (errMsg) => {
        setError(errMsg);
        setRefreshing(false);
      },
      onLastUpdate: (time) => {
        setLastUpdated(time);
        setRefreshing(false);
      },
    });
    void manager.start();
  }, [symbol, timeframe]);

  useEffect(() => {
    if (lastWsMessageTime !== undefined && lastUpdated !== null) {
      const timeSinceLastMessage = Date.now() - lastWsMessageTime;
      const STALENESS_THRESHOLD = 5000;
      if (timeSinceLastMessage > STALENESS_THRESHOLD) {
        if (restPollRef.current === null) {
          restPollRef.current = window.setTimeout(() => {
            restPollRef.current = null;
            if (managerRef.current && !managerRef.current.destroyed) {
              managerRef.current.checkRestPrice().then(() => {});
            }
          }, 2000);
        }
      }
    }
  }, [lastWsMessageTime, lastUpdated]);

  const indicators = useMemo(
    () => (snapshot === null ? null : computeIndicators(snapshot.candles)),
    [snapshot],
  );

  const signal = useMemo(() => {
    if (snapshot === null || indicators === null || snapshot.candles.length < 2) {
      return null;
    }
    return evaluateSignalAt(snapshot.candles, indicators, risk, timeframe);
  }, [snapshot, indicators, risk, timeframe]);

  const isLive = connectionState === "connected";

  return {
    snapshot,
    indicators,
    signal,
    loading,
    refreshing,
    error,
    lastUpdated,
    refresh,
    connectionState,
    isLive,
    lastCandleClosed,
    lastRestPrice,
  };
}