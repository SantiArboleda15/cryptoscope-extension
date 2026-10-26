import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  IndicatorSet,
  MarketSnapshot,
  RiskSettings,
  Timeframe,
  TradeSignal,
} from "@cryptoscope/shared";
import { computeIndicators, evaluateSignalAt } from "../analysis";
import { fetchMarketSnapshot } from "../services/binance";

interface UseMarketDataResult {
  snapshot: MarketSnapshot | null;
  indicators: IndicatorSet | null;
  signal: TradeSignal | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastUpdated: number | null;
  refresh: () => void;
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
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(
    async (background: boolean) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const nextSnapshot = await fetchMarketSnapshot(symbol, timeframe, 500, controller.signal);
        if (!controller.signal.aborted) {
          setSnapshot(nextSnapshot);
          setLastUpdated(Date.now());
        }
      } catch (cause) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          cause instanceof Error ? cause.message : "Error desconocido al cargar el mercado.";
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [symbol, timeframe],
  );

  useEffect(() => {
    setSnapshot(null);
    setLastUpdated(null);
    void load(false);
    const intervalMs = Math.max(autoRefreshSeconds, 5) * 1000;
    const interval = window.setInterval(() => {
      void load(true);
    }, intervalMs);
    return () => {
      window.clearInterval(interval);
      abortRef.current?.abort();
    };
  }, [load, autoRefreshSeconds]);

  const refresh = useCallback(() => {
    void load(true);
  }, [load]);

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

  return {
    snapshot,
    indicators,
    signal,
    loading,
    refreshing,
    error,
    lastUpdated,
    refresh,
  };
}
