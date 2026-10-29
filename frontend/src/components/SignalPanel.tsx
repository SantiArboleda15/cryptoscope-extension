import type { TradeSignal } from "@cryptoscope/shared";
import { SignalBadge } from "./SignalBadge";
import {
  formatPercent,
  formatPrice,
  formatSignedPercent,
  toneForNumber,
  trendLabel,
  volatilityLabel,
} from "../utils/format";

interface SignalPanelProps {
  signal: TradeSignal | null;
  compact?: boolean;
}

export function SignalPanel({ signal, compact = false }: SignalPanelProps) {
  if (signal === null) {
    return <div className="panel-empty">Esperando datos suficientes para calcular la señal.</div>;
  }

  const macd = signal.indicators.macd[signal.indicators.macd.length - 1] ?? null;
  const rsi = signal.context.rsi;
  const emaAlignment =
    signal.context.emaFast === null || signal.context.emaSlow === null
      ? "—"
      : signal.context.emaFast > signal.context.emaSlow
        ? "Alcista"
        : signal.context.emaFast < signal.context.emaSlow
          ? "Bajista"
          : "Plana";
  const emaTone =
    emaAlignment === "Alcista" ? "positive" : emaAlignment === "Bajista" ? "negative" : "neutral";
  const metrics = [
    {
      label: "Tendencia",
      value: trendLabel(signal.context.trend),
      tone:
        signal.context.trend === "BULLISH"
          ? "positive"
          : signal.context.trend === "BEARISH"
            ? "negative"
            : "neutral",
    },
    { label: "Cruce EMA 20/50", value: emaAlignment, tone: emaTone },
    {
      label: "MACD",
      value: macd === null ? "—" : `${macd.histogram >= 0 ? "+" : ""}${formatPrice(macd.histogram)}`,
      tone: toneForNumber(macd?.histogram),
    },
    {
      label: "RSI 14",
      value: rsi === null ? "—" : `${rsi.toFixed(1)} · ${rsi >= 70 ? "Sobrecompra" : rsi <= 30 ? "Sobreventa" : "Neutral"}`,
      tone: rsi === null ? "neutral" : rsi > 55 ? "positive" : rsi < 45 ? "negative" : "neutral",
    },
    {
      label: "Momentum",
      value: formatSignedPercent(signal.context.priceChangePercent),
      tone: toneForNumber(signal.context.priceChangePercent),
    },
    {
      label: "Volatilidad",
      value: `${volatilityLabel(signal.context.volatility)} · ATR ${signal.context.atrPercent === null ? "—" : formatPercent(signal.context.atrPercent)}`,
      tone: signal.context.volatility === "HIGH" ? "negative" : "neutral",
    },
  ];

  return (
    <section className={`panel signal-panel${compact ? " signal-panel--compact" : ""}`}>
      <div className="signal-panel__header">
        <div>
          <span className="eyebrow">Señal técnica</span>
          <SignalBadge
            direction={signal.direction}
            confidence={signal.confidence}
            size={compact ? "md" : "lg"}
          />
        </div>
        <div className="signal-panel__price">
          <span>Precio</span>
          <strong>{formatPrice(signal.price)}</strong>
        </div>
      </div>

      <div className="confidence">
        <div className="confidence__labels">
          <span>Convicción</span>
          <strong>{signal.confidence}%</strong>
        </div>
        <div className="confidence__track">
          <span
            className={`confidence__fill confidence__fill--${signal.direction.toLowerCase()}`}
            style={{ width: `${Math.min(Math.max(signal.confidence, 0), 100)}%` }}
          />
        </div>
      </div>

      <p className="signal-panel__summary">{signal.context.summary}</p>

      <div className="signal-metrics">
        {metrics.map((metric) => (
          <div className="signal-metric" key={metric.label}>
            <span className="signal-metric__label">{metric.label}</span>
            <strong className={`signal-metric__value tone-${metric.tone}`}>{metric.value}</strong>
          </div>
        ))}
      </div>

      {signal.context.trend === "RANGE" &&
        (signal.direction === "LONG" || signal.direction === "SHORT") && (
          <div className="lateral-alert lateral-alert--compact" role="alert">
            <span className="lateral-alert__icon" aria-hidden="true">⚠️</span>
            <div>
              <strong className="lateral-alert__title">Señal de baja claridad direccional</strong>
              <p className="lateral-alert__text">
                El mercado está lateral. Esta señal se basa en los indicadores actuales, pero no confirma una
                tendencia sostenida. La dirección puede cambiar.
              </p>
            </div>
          </div>
        )}

      {!compact ? (
        <>
          <div className="signal-factors__head">
            <span>Factores técnicos</span>
            <span>{signal.factors.length} analizados</span>
          </div>
          <ul className="factor-list">
            {signal.factors.map((factor) => (
              <li key={factor.id} className={`factor factor--${factor.bias.toLowerCase()}`}>
                <span className="factor__dot" aria-hidden="true" />
                <div className="factor__body">
                  <div className="factor__top">
                    <strong>{factor.label}</strong>
                    <span>{factor.bias === "BULLISH" ? "Alcista" : factor.bias === "BEARISH" ? "Bajista" : "Neutral"}</span>
                  </div>
                  <p>{factor.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <div className="signal-panel__footer">
        <span>Score {formatPercent(signal.score, 0)}</span>
        <span>{signal.factors.length} factores</span>
        <span>Confianza {signal.confidence}%</span>
      </div>
    </section>
  );
}
