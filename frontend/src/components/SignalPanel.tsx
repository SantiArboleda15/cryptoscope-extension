import type { TradeSignal } from "@cryptoscope/shared";
import { SignalBadge } from "./SignalBadge";
import { formatPercent, formatPrice } from "../utils/format";

interface SignalPanelProps {
  signal: TradeSignal | null;
  compact?: boolean;
}

export function SignalPanel({ signal, compact = false }: SignalPanelProps) {
  if (signal === null) {
    return <div className="panel-empty">Esperando datos suficientes para calcular la señal.</div>;
  }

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
      ) : null}

      <div className="signal-panel__footer">
        <span>Score {formatPercent(signal.score, 0)}</span>
        <span>RSI {signal.context.rsi === null ? "—" : signal.context.rsi.toFixed(1)}</span>
        <span>ATR {signal.context.atrPercent === null ? "—" : `${signal.context.atrPercent.toFixed(2)}%`}</span>
      </div>
    </section>
  );
}
