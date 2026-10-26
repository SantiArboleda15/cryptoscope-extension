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

function IndicatorCell({ label, value, hint, tone = "neutral" }: IndicatorCellProps) {
  return (
    <div className="indicator-cell">
      <span className="indicator-cell__label">{label}</span>
      <strong className={`indicator-cell__value tone-${tone}`}>{value}</strong>
      <span className="indicator-cell__hint">{hint}</span>
    </div>
  );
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
          hint={rsiValue === null ? "Sin datos" : rsiValue > 70 ? "Sobrecompra" : rsiValue < 30 ? "Sobreventa" : "Zona neutral"}
          tone={rsiValue === null ? "neutral" : rsiValue > 55 ? "positive" : rsiValue < 45 ? "negative" : "neutral"}
        />
        <IndicatorCell
          label="MACD"
          value={
            macdValue === null
              ? "—"
              : `${macdValue.histogram >= 0 ? "+" : ""}${formatPrice(macdValue.histogram)}`
          }
          hint="Histograma"
          tone={toneForNumber(macdValue?.histogram)}
        />
        <IndicatorCell
          label="ATR 14"
          value={atrValue === null ? "—" : formatPrice(atrValue)}
          hint={context.atrPercent === null ? "Sin datos" : `${formatPercent(context.atrPercent)} del precio`}
        />
        <IndicatorCell
          label="EMA 20 / 50"
          value={
            emaFast === null || emaSlow === null
              ? "—"
              : `${formatPrice(emaFast)} / ${formatPrice(emaSlow)}`
          }
          hint={emaFast !== null && emaSlow !== null ? (emaFast > emaSlow ? "Cruce alcista" : "Cruce bajista") : "Sin datos"}
          tone={
            emaFast === null || emaSlow === null
              ? "neutral"
              : emaFast > emaSlow
                ? "positive"
                : "negative"
          }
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
