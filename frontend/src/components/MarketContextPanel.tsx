import type { MarketContext } from "@cryptoscope/shared";
import {
  formatPercent,
  formatPrice,
  formatSignedPercent,
  toneForNumber,
  trendLabel,
  volatilityLabel,
} from "../utils/format";

interface MarketContextPanelProps {
  context: MarketContext;
}

export function MarketContextPanel({ context }: MarketContextPanelProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">Contexto</span>
          <h2>Estado del mercado</h2>
        </div>
      </div>

      <p className="context-summary">{context.summary}</p>

      <div className="context-grid">
        <div className="context-row">
          <span>Tendencia</span>
          <strong className={`pill pill--${context.trend.toLowerCase()}`}>{trendLabel(context.trend)}</strong>
        </div>
        <div className="context-row">
          <span>Volatilidad</span>
          <strong
            className={
              context.volatility === "HIGH"
                ? "tone-negative"
                : context.volatility === "LOW"
                  ? "tone-positive"
                  : "tone-neutral"
            }
          >
            {volatilityLabel(context.volatility)}
            {context.atrPercent === null ? "" : ` · ATR ${formatPercent(context.atrPercent)}`}
          </strong>
        </div>
        <div className="context-row">
          <span>RSI</span>
          <strong
            className={
              context.rsi === null
                ? "tone-neutral"
                : context.rsi > 55
                  ? "tone-positive"
                  : context.rsi < 45
                    ? "tone-negative"
                    : "tone-neutral"
            }
          >
            {context.rsi === null ? "—" : context.rsi.toFixed(1)}
          </strong>
        </div>
        <div className="context-row">
          <span>Momentum 10 velas</span>
          <strong className={`tone-${toneForNumber(context.priceChangePercent)}`}>
            {formatSignedPercent(context.priceChangePercent)}
          </strong>
        </div>
        <div className="context-row">
          <span>EMA rápida</span>
          <strong>{formatPrice(context.emaFast)}</strong>
        </div>
        <div className="context-row">
          <span>EMA lenta</span>
          <strong>{formatPrice(context.emaSlow)}</strong>
        </div>
        <div className="context-row">
          <span>EMA tendencia</span>
          <strong>{formatPrice(context.emaTrend)}</strong>
        </div>
      </div>
    </section>
  );
}
