import { useEffect, useRef } from "react";
import type { Candle, IndicatorSet, NullableSeries } from "@cryptoscope/shared";
import { createChart, ColorType, CandlestickSeries, LineSeries, HistogramSeries } from "lightweight-charts";

interface CandlestickChartProps {
  candles: readonly Candle[];
  indicators: IndicatorSet;
}

export function CandlestickChart({ candles, indicators }: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);
  const candleSeriesRef = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);
  const volumeSeriesRef = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);
  const ema20Ref = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);
  const ema50Ref = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);
  const ema200Ref = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);
  const priceLineRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: "#0b0f1a" }, textColor: "#94a3b8" },
      grid: { vertLines: { color: "#1e2a40" }, horzLines: { color: "#1e2a40" } },
      rightPriceScale: { borderColor: "#31405c" },
      timeScale: { borderColor: "#31405c", timeVisible: true, secondsVisible: false },
      crosshair: { mode: 1 },
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight || 420,
    });
    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
      lastValueVisible: true,
      priceLineVisible: true,
    });
    candleSeriesRef.current = candleSeries;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "volume",
      lastValueVisible: false,
      priceLineVisible: false,
    });
    chart.priceScale("volume").applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
    volumeSeriesRef.current = volumeSeries;

    ema20Ref.current = chart.addSeries(LineSeries, { color: "#38bdf8", lineWidth: 2, lastValueVisible: false, priceLineVisible: false });
    ema50Ref.current = chart.addSeries(LineSeries, { color: "#f59e0b", lineWidth: 2, lastValueVisible: false, priceLineVisible: false });
    ema200Ref.current = chart.addSeries(LineSeries, { color: "#a78bfa", lineWidth: 2, lastValueVisible: false, priceLineVisible: false });

    const resizeObserver = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      ema20Ref.current = null;
      ema50Ref.current = null;
      ema200Ref.current = null;
    };
  }, []);

  useEffect(() => {
    if (!candleSeriesRef.current) return;
    const candleData = candles.map((c) => ({
      time: (c.openTime / 1000) as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));
    candleSeriesRef.current.setData(candleData);

    if (volumeSeriesRef.current) {
      const volumeData = candles.map((c) => ({
        time: (c.openTime / 1000) as any,
        value: c.volume,
        color: c.close >= c.open ? "rgba(34,197,94,0.35)" : "rgba(239,68,68,0.35)",
      }));
      volumeSeriesRef.current.setData(volumeData);
    }

    const toLineData = (series: NullableSeries, offset = 0) =>
      candles
        .map((c, i) => {
          const value = series[i + offset];
          if (value === null || value === undefined || !Number.isFinite(value)) return null;
          return { time: (c.openTime / 1000) as any, value };
        })
        .filter(Boolean) as { time: any; value: number }[];

    if (ema20Ref.current) ema20Ref.current.setData(toLineData(indicators.emaFast));
    if (ema50Ref.current) ema50Ref.current.setData(toLineData(indicators.emaSlow));
    if (ema200Ref.current) ema200Ref.current.setData(toLineData(indicators.emaTrend));

    if (chartRef.current && candles.length > 0) {
      const timeScale = chartRef.current.timeScale();
      const visibleRange = timeScale.getVisibleRange();
      const lastTime = candles[candles.length - 1]!.openTime / 1000;
      if (visibleRange === null || Number(visibleRange.to) >= lastTime - 60) {
        timeScale.scrollToRealTime();
      }
    }
  }, [candles, indicators]);

  if (candles.length === 0) {
    return <div className="chart-empty">Sin velas disponibles.</div>;
  }

  return (
    <div className="chart" style={{ width: "100%", height: "100%", minHeight: "420px", display: "flex", flexDirection: "column", gap: "6px" }}>
      <div className="chart__legend">
        <span><i className="chart__swatch" style={{ background: "#38bdf8" }} /> EMA 20</span>
        <span><i className="chart__swatch" style={{ background: "#f59e0b" }} /> EMA 50</span>
        <span><i className="chart__swatch" style={{ background: "#a78bfa" }} /> EMA 200</span>
      </div>
      <div ref={containerRef} style={{ flex: 1, minHeight: 0, width: "100%" }} />
    </div>
  );
}