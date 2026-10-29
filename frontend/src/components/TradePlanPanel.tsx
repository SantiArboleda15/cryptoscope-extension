import type { TradeSignal } from "@cryptoscope/shared";
import { directionLabel, formatPercent, formatPrice, formatRatio } from "../utils/format";

interface TradePlanPanelProps {
  signal: TradeSignal | null;
}

export function TradePlanPanel({ signal }: TradePlanPanelProps) {
  const plan = signal?.plan ?? null;
  const levelMin = plan === null ? 0 : Math.min(plan.stopLoss, plan.takeProfit);
  const levelMax = plan === null ? 0 : Math.max(plan.stopLoss, plan.takeProfit);
  const levelRange = levelMax - levelMin;
  const levelPosition = (value: number) => (levelRange > 0 ? ((value - levelMin) / levelRange) * 100 : 50);

  return (
    <section className="panel trade-plan-panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">Gestión del riesgo</span>
          <h2>Plan táctico</h2>
        </div>
        {signal !== null ? (
          <span className={`pill pill--${signal.direction.toLowerCase()}`}>
            {directionLabel(signal.direction)}
          </span>
        ) : null}
      </div>

      {signal === null || plan === null ? (
        <div className="panel-empty">
          No hay una operación activa. CryptoScope espera una configuración con ventaja
          estadística suficiente.
        </div>
      ) : (
        <>
          <div className="plan-visual" aria-hidden="true">
            <div className="plan-visual__track">
              <span
                className="plan-visual__zone plan-visual__zone--risk"
                style={{
                  left: `${Math.min(levelPosition(plan.stopLoss), levelPosition(plan.entry))}%`,
                  width: `${Math.abs(levelPosition(plan.entry) - levelPosition(plan.stopLoss))}%`,
                }}
              />
              <span
                className="plan-visual__zone plan-visual__zone--reward"
                style={{
                  left: `${Math.min(levelPosition(plan.takeProfit), levelPosition(plan.entry))}%`,
                  width: `${Math.abs(levelPosition(plan.entry) - levelPosition(plan.takeProfit))}%`,
                }}
              />
              <span className="plan-visual__marker plan-visual__marker--stop" style={{ left: `${levelPosition(plan.stopLoss)}%` }} />
              <span className="plan-visual__marker plan-visual__marker--entry" style={{ left: `${levelPosition(plan.entry)}%` }} />
              <span className="plan-visual__marker plan-visual__marker--target" style={{ left: `${levelPosition(plan.takeProfit)}%` }} />
            </div>
            <div className="plan-visual__labels">
              {[
                { key: "stop", label: `SL ${formatPrice(plan.stopLoss)}`, tone: "tone-negative", position: levelPosition(plan.stopLoss) },
                { key: "entry", label: `Entrada ${formatPrice(plan.entry)}`, tone: "tone-muted", position: levelPosition(plan.entry) },
                { key: "target", label: `TP ${formatPrice(plan.takeProfit)}`, tone: "tone-positive", position: levelPosition(plan.takeProfit) },
              ]
                .sort((a, b) => a.position - b.position)
                .map((item) => (
                  <span key={item.key} className={item.tone}>
                    {item.label}
                  </span>
                ))}
            </div>
          </div>

          <div className="plan-grid">
            <div className="plan-item">
              <span>Entrada</span>
              <strong>{formatPrice(plan.entry)}</strong>
            </div>
            <div className="plan-item plan-item--stop">
              <span>Stop loss</span>
              <strong>{formatPrice(plan.stopLoss)}</strong>
              <small>{formatPercent((Math.abs(plan.entry - plan.stopLoss) / plan.entry) * 100)}</small>
            </div>
            <div className="plan-item plan-item--target">
              <span>Take profit</span>
              <strong>{formatPrice(plan.takeProfit)}</strong>
              <small>{formatPercent((Math.abs(plan.takeProfit - plan.entry) / plan.entry) * 100)}</small>
            </div>
            <div className="plan-item">
              <span>Riesgo / beneficio</span>
              <strong>1 : {formatRatio(plan.riskRewardRatio)}</strong>
            </div>
            <div className="plan-item">
              <span>Riesgo máximo</span>
              <strong>{formatPrice(plan.riskAmount)} USDT</strong>
              <small>{formatPercent(plan.riskPercent)} de la cuenta</small>
            </div>
            <div className="plan-item">
              <span>Tamaño teórico</span>
              <strong>{plan.positionSize.toFixed(4)}</strong>
              <small>unidades del activo</small>
            </div>
          </div>
          <p className="disclaimer">
            Niveles calculados con ATR y la configuración de riesgo. No constituyen
            asesoramiento financiero.
          </p>
        </>
      )}
    </section>
  );
}
