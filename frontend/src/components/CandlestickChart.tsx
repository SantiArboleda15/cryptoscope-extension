import { useId, useState, type MouseEvent } from "react";
import type { Candle, IndicatorSet, NullableSeries } from "@cryptoscope/shared";
import { formatPrice, formatTime } from "../utils/format";

interface CandlestickChartProps {
  candles: readonly Candle[];
  indicators: IndicatorSet;
  maxCandles?: number;
}

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 560;
const PLOT_LEFT = 8;
const PLOT_RIGHT = VIEW_WIDTH - 70;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;
const PRICE_TOP = 14;
const PRICE_HEIGHT = 290;
const VOLUME_TOP = PRICE_TOP + PRICE_HEIGHT + 20;
const VOLUME_HEIGHT = 70;

const COLORS = {
  grid: "#1e2a40",
  axis: "#31405c",
  text: "#7f90ab",
  up: "#22c55e",
  down: "#ef4444",
  emaFast: "#38bdf8",
  emaSlow: "#f59e0b",
  emaTrend: "#a78bfa",
  crosshair: "#94a3b8",
};

function buildPath(
  series: NullableSeries,
  start: number,
  count: number,
  xFor: (visibleIndex: number) => number,
  yFor: (value: number) => number,
): string {
  let path = "";
  let drawing = false;
  for (let offset = 0; offset < count; offset += 1) {
    const value = series[start + offset];
    if (value === null || value === undefined || !Number.isFinite(value)) {
      drawing = false;
      continue;
    }
    const command = drawing ? "L" : "M";
    path += `${command}${xFor(offset).toFixed(2)},${yFor(value).toFixed(2)} `;
    drawing = true;
  }
  return path.trim();
}

export function CandlestickChart({
  candles,
  indicators,
  maxCandles = 140,
}: CandlestickChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const clipId = `price-clip-${useId().replace(/:/g, "")}`;

  if (candles.length === 0) {
    return <div className="chart-empty">Sin velas disponibles.</div>;
  }

  const visibleCount = Math.min(candles.length, maxCandles);
  const start = candles.length - visibleCount;
  const visible = candles.slice(start);
  const step = PLOT_WIDTH / visible.length;
  const bodyWidth = Math.max(step * 0.58, 1.2);
  const xFor = (visibleIndex: number) => PLOT_LEFT + (visibleIndex + 0.5) * step;

  let priceMin = Number.POSITIVE_INFINITY;
  let priceMax = Number.NEGATIVE_INFINITY;
  let volumeMax = 0;

  for (let offset = 0; offset < visible.length; offset += 1) {
    const candle = visible[offset];
    if (candle === undefined) {
      continue;
    }
    priceMin = Math.min(priceMin, candle.low);
    priceMax = Math.max(priceMax, candle.high);
    volumeMax = Math.max(volumeMax, candle.volume);
  }

  for (const series of [indicators.emaFast, indicators.emaSlow, indicators.emaTrend]) {
    for (let offset = 0; offset < visible.length; offset += 1) {
      const value = series[start + offset];
      if (value !== null && value !== undefined && Number.isFinite(value)) {
        priceMin = Math.min(priceMin, value);
        priceMax = Math.max(priceMax, value);
      }
    }
  }

  if (!Number.isFinite(priceMin) || !Number.isFinite(priceMax)) {
    priceMin = 0;
    priceMax = 1;
  }
  if (priceMin === priceMax) {
    const padding = Math.abs(priceMin) * 0.001 || 1;
    priceMin -= padding;
    priceMax += padding;
  }
  const pricePadding = (priceMax - priceMin) * 0.06;
  priceMin -= pricePadding;
  priceMax += pricePadding;

  const safeVolumeMax = volumeMax > 0 ? volumeMax : 1;
  const yPrice = (value: number) =>
    PRICE_TOP + ((priceMax - value) / (priceMax - priceMin)) * PRICE_HEIGHT;
  const yVolume = (value: number) =>
    VOLUME_TOP + VOLUME_HEIGHT - (value / safeVolumeMax) * VOLUME_HEIGHT;

  const activeIndex = hoverIndex ?? candles.length - 1;
  const activeCandle = candles[activeIndex];
  const activeVisibleIndex = activeIndex - start;
  const activeX = xFor(activeVisibleIndex);

  const handleMouseMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH;
    if (x < PLOT_LEFT || x > PLOT_RIGHT) {
      setHoverIndex(null);
      return;
    }
    const ratio = (x - PLOT_LEFT) / PLOT_WIDTH;
    const offset = Math.min(Math.floor(ratio * visible.length), visible.length - 1);
    setHoverIndex(start + offset);
  };

  const fastPath = buildPath(indicators.emaFast, start, visible.length, xFor, yPrice);
  const slowPath = buildPath(indicators.emaSlow, start, visible.length, xFor, yPrice);
  const trendPath = buildPath(indicators.emaTrend, start, visible.length, xFor, yPrice);

  const gridRatios = [0, 0.25, 0.5, 0.75, 1];
  const labelRatios = [0, 1 / 3, 2 / 3, 1];
  const labelIndexes = Array.from(
    new Set(labelRatios.map((ratio) => Math.round(ratio * (visible.length - 1)))),
  );

  return (
    <div className="chart">
      <div className="chart__legend">
        <span>
          <i className="chart__swatch" style={{ background: COLORS.emaFast }} /> EMA 20
        </span>
        <span>
          <i className="chart__swatch" style={{ background: COLORS.emaSlow }} /> EMA 50
        </span>
        <span>
          <i className="chart__swatch" style={{ background: COLORS.emaTrend }} /> EMA 200
        </span>
        <span className="chart__count">{visible.length} velas visibles</span>
      </div>
      <svg
        className="chart__svg"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="img"
        aria-label="Gráfico de velas con volumen y medias móviles"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PLOT_LEFT} y={PRICE_TOP} width={PLOT_WIDTH} height={PRICE_HEIGHT} />
          </clipPath>
        </defs>

        {gridRatios.map((ratio) => {
          const y = PRICE_TOP + PRICE_HEIGHT * ratio;
          const value = priceMax - (priceMax - priceMin) * ratio;
          return (
            <g key={ratio}>
              <line
                x1={PLOT_LEFT}
                x2={PLOT_RIGHT}
                y1={y}
                y2={y}
                stroke={COLORS.grid}
                strokeWidth={1}
              />
              <text x={PLOT_RIGHT + 8} y={y + 4} fill={COLORS.text} fontSize={11}>
                {formatPrice(value)}
              </text>
            </g>
          );
        })}

        <g clipPath={`url(#${clipId})`}>
          {visible.map((candle, offset) => {
            const x = xFor(offset);
            const color = candle.close >= candle.open ? COLORS.up : COLORS.down;
            const bodyTop = yPrice(Math.max(candle.open, candle.close));
            const bodyBottom = yPrice(Math.min(candle.open, candle.close));
            const bodyHeight = Math.max(bodyBottom - bodyTop, 1.2);
            return (
              <g key={candle.openTime}>
                <line
                  x1={x}
                  x2={x}
                  y1={yPrice(candle.high)}
                  y2={yPrice(candle.low)}
                  stroke={color}
                  strokeWidth={1}
                />
                <rect
                  x={x - bodyWidth / 2}
                  y={bodyTop}
                  width={bodyWidth}
                  height={bodyHeight}
                  fill={color}
                  rx={0.5}
                />
              </g>
            );
          })}

          {fastPath !== "" ? (
            <path d={fastPath} fill="none" stroke={COLORS.emaFast} strokeWidth={1.6} />
          ) : null}
          {slowPath !== "" ? (
            <path d={slowPath} fill="none" stroke={COLORS.emaSlow} strokeWidth={1.6} />
          ) : null}
          {trendPath !== "" ? (
            <path d={trendPath} fill="none" stroke={COLORS.emaTrend} strokeWidth={1.6} />
          ) : null}

          {hoverIndex !== null && activeVisibleIndex >= 0 && activeVisibleIndex < visible.length ? (
            <line
              x1={activeX}
              x2={activeX}
              y1={PRICE_TOP}
              y2={PRICE_TOP + PRICE_HEIGHT}
              stroke={COLORS.crosshair}
              strokeWidth={1}
              strokeDasharray="4 4"
              opacity={0.7}
            />
          ) : null}
        </g>

        {visible.map((candle, offset) => {
          const color = candle.close >= candle.open ? COLORS.up : COLORS.down;
          const height = Math.max(
            VOLUME_TOP + VOLUME_HEIGHT - yVolume(candle.volume),
            1,
          );
          return (
            <rect
              key={`volume-${candle.openTime}`}
              x={xFor(offset) - bodyWidth / 2}
              y={VOLUME_TOP + VOLUME_HEIGHT - height}
              width={bodyWidth}
              height={height}
              fill={color}
              opacity={0.35}
            />
          );
        })}

        <line
          x1={PLOT_LEFT}
          x2={PLOT_RIGHT}
          y1={VOLUME_TOP}
          y2={VOLUME_TOP}
          stroke={COLORS.grid}
          strokeWidth={1}
        />

        {labelIndexes.map((offset) => {
          const candle = visible[offset];
          if (candle === undefined) {
            return null;
          }
          return (
            <text
              key={`label-${offset}`}
              x={xFor(offset)}
              y={VIEW_HEIGHT - 6}
              fill={COLORS.text}
              fontSize={11}
              textAnchor={offset === 0 ? "start" : offset === visible.length - 1 ? "end" : "middle"}
            >
              {formatTime(candle.closeTime)}
            </text>
          );
        })}

        {activeCandle !== undefined ? (
          <g pointerEvents="none">
            <rect
              x={PLOT_LEFT + 4}
              y={PRICE_TOP + 4}
              width={PLOT_WIDTH - 8}
              height={22}
              rx={6}
              fill="#070b14"
              opacity={0.82}
            />
            <text
              x={PLOT_LEFT + 12}
              y={PRICE_TOP + 19}
              fill="#cbd5e1"
              fontSize={11.5}
              fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
            >
              {`O ${formatPrice(activeCandle.open)}   H ${formatPrice(activeCandle.high)}   L ${formatPrice(activeCandle.low)}   C ${formatPrice(activeCandle.close)}   V ${activeCandle.volume.toFixed(2)}`}
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
