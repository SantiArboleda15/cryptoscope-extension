import React from "react";
import type { IndicatorSet, MarketContext } from "@cryptoscope/shared";
import { formatPercent, formatPrice, toneForNumber } from "../utils/format";

interface IndicatorPanelProps {
  indicators: IndicatorSet;
  context: MarketContext;
}

interface IndicatorCellProps {
  label: string;
  value: string;
  hint: string;
  tone?: "positive" | "negative" | "neutral";
}

function IndicatorCell({
  label,
  value,
  hint,
  tone = "neutral",
}: IndicatorCellProps) {
  return (
    <div className="indicator-cell">
      <span className="indicator-cell__label">{label}</span>
      <strong className={`indicator-cell__value tone-${tone}`}>{value}</strong>
      <span className="indicator-cell__hint">{hint}</span>
    </div>
  );
}

/** Ayudas educativas para cada indicador */
const indicatorHints = {
  rsi:
    "RSI 14 (Relative Strength Index): Mide la fuerza del movimiento de precio en una escala de 0 a 100. Por encima de 70 indica sobrecompra (posible reversión bajista), por debajo de 30 indica sobreventa (posible reversión alcista). Zona neutral entre 40-60.",
  macd:
    "MACD (Moving Average Convergence Divergence): Muestra la relación entre dos EMAs (rápida y lenta) y su histograma. Cuando la línea MACD cruza por encima de la señal, es alcista; cuando cruza por debajo, es bajista.",
  atr:
    "ATR 14 (Average True Range): Mide la volatilidad promedio de las velas en 14 periodos. Valores altos indican alta volatilidad y movimiento de precio amplio; valores bajos indican baja volatilidad y movimiento contenido.",
  ema:
    "EMA (Media Móvil Exponencial): Pesa más los precios récientes. EMA 20/50 son para corto plazo, EMA 200 para tendencia general. Cuando EMA rápida está por encima de la lenta, tendencia alcista; cuando está por debajo, bajista.",
};

/** Extrae el tipo de indicador desde la etiqueta */
function getIndicatorType(label: string): keyof typeof indicatorHints {
  const lower = label.toLowerCase();
  if (lower.includes("rsi")) return "rsi";
  if (lower.includes("macd")) return "macd";
  if (lower.includes("atr")) return "atr";
  if (lower.includes("ema")) return "ema";
  return "ema";
}

export function IndicatorPanel({ indicators, context }: IndicatorPanelProps) {
  const index = indicators.rsi.length - 1;
  const rsiValue = indicators.rsi[index] ?? null;
  const macdValue = indicators.macd[index] ?? null;
  const atrValue = indicators.atr[index] ?? null;
  const emaFast = indicators.emaFast[index] ?? null;
  const emaSlow = indicators.emaSlow[index] ?? null;
  const emaTrend = indicators.emaTrend[index] ?? null;

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">Indicadores</span>
          <h2>Lectura técnica</h2>
        </div>
        <span className={`pill pill--${context.trend.toLowerCase()}`}>
          {context.trend === "BULLISH" ? "Alcista" : context.trend === "BEARISH" ? "Bajista" : "Lateral"}
        </span>
      </div>

      <div className="indicator-grid">
        <IndicatorCell
          label="RSI 14"
          value={rsiValue === null ? "—" : rsiValue.toFixed(1)}
          hint={rsiValue === null
            ? "Sin datos"
            : indicatorHints.rsi}
          tone={rsiValue === null ? "neutral" : rsiValue > 55 ? "positive" : rsiValue < 45 ? "negative" : "neutral"}
        />
        <IndicatorCell
          label="MACD"
          value={
            macdValue === null
              ? "—"
              : `${macdValue.histogram >= 0 ? "+" : ""}${formatPrice(macdValue.histogram)}`
          }
          hint={macdValue === null
            ? "Sin datos"
            : indicatorHints.macd}
          tone={toneForNumber(macdValue?.histogram)}
        />
        <IndicatorCell
          label="ATR 14"
          value={atrValue === null ? "—" : formatPrice(atrValue)}
          hint={atrValue === null
            ? "Sin datos"
            : indicatorHints.atr}
        />
        <IndicatorCell
          label="EMA 20 / 50"
          value={
            emaFast === null || emaSlow === null
              ? "—"
              : `${formatPrice(emaFast)} / ${formatPrice(emaSlow)}`
          }
          hint={emaFast === null || emaSlow === null
            ? "Sin datos"
            : indicatorHints.ema}
        />
      </div>

      <div className="indicator-ema">
        <span>EMA 200</span>
        <strong>{formatPrice(emaTrend)}</strong>
        <span
          className={
            context.trend === "BULLISH"
              ? "tone-positive"
              : context.trend === "BEARISH"
                ? "tone-negative"
                : "tone-neutral"
          }
        >
          {context.emaTrend === null
            ? "Sin datos"
            : context.trend === "BULLISH"
              ? "Precio por encima"
              : context.trend === "BEARISH"
                ? "Precio por debajo"
                : "Precio en rango"}
        </span>
      </div>
    </section>
  );
}