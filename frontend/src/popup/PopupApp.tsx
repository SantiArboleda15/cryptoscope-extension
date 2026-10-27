import { useMarketData } from "../hooks/useMarketData";
import { useSettings } from "../hooks/useSettings";
import { openDashboard } from "../services/extension";
import { SignalPanel } from "../components/SignalPanel";
import { SelectField } from "../components/SelectField";
import { StateMessage } from "../components/StateMessage";
import { getSymbolOptions, getTimeframeOptions } from "../utils/options";
import {
  formatCompact,
  formatPrice,
  formatSignedPercent,
  formatTime,
  toneForNumber,
  trendLabel,
} from "../utils/format";

export function PopupApp() {
  const { settings, updateSettings } = useSettings();
  const { snapshot, signal, loading, refreshing, error, lastUpdated, refresh, connectionState, isLive, lastCandleClosed } =
    useMarketData(
      settings.symbol,
      settings.timeframe,
      settings.risk,
      settings.autoRefreshSeconds,
    );

  const ticker = snapshot?.ticker ?? null;
  const lastAggPrice = snapshot?.lastAggPrice ?? null;
  const price = lastAggPrice ?? ticker?.lastPrice ?? signal?.price ?? null;
  const change = lastAggPrice !== null ? lastAggPrice - (snapshot?.ticker?.lastPrice ?? 0) : (ticker?.priceChangePercent ?? null);
  const plan = signal?.plan ?? null;

  const connectionLabel =
    connectionState === "connected"
      ? "En tiempo real"
      : connectionState === "reconnecting"
        ? "Reconectando"
        : connectionState === "connecting"
          ? "Conectando"
          : "Desconectado";

  const signalStatusLabel =
    signal === null
      ? null
      : lastCandleClosed === false
        ? "Provisional"
        : "Confirmada";

  return (
    <div className="popup-shell">
      <header className="popup-header">
        <div className="brand">
          <img className="brand__mark" src="/icons/cryptoscope-logo.png" alt="CryptoScope logo" />
          <span className="brand__text">
            <strong>CryptoScope</strong>
            <small>Technical Analysis</small>
          </span>
        </div>
        <button type="button" className="button button--ghost button--sm" onClick={openDashboard}>
          Dashboard
        </button>
      </header>

      <div className="popup-controls">
        <SelectField
          label="Símbolo"
          value={settings.symbol}
          options={getSymbolOptions(settings.symbol)}
          onChange={(value) => {
            void updateSettings({ symbol: value });
          }}
        />
        <SelectField
          label="Temporalidad"
          value={settings.timeframe}
          options={getTimeframeOptions()}
          onChange={(value) => {
            void updateSettings({ timeframe: value as typeof settings.timeframe });
          }}
        />
        <button
          type="button"
          className="button button--primary button--sm"
          onClick={() => window.location.hash = "#academy"}
        >
          Academy
        </button>
      </div>

      {error !== null ? <div className="banner banner--error">{error}</div> : null}

      {loading && snapshot === null ? (
        <StateMessage
          kind="loading"
          title="Cargando mercado"
          description="Conectando con Binance Futures en tiempo real."
        />
      ) : null}

      {!loading && snapshot === null && error === null ? (
        <StateMessage
          kind="empty"
          title="Sin datos"
          description="No se recibieron velas para este símbolo."
          actionLabel="Reintentar"
          onAction={refresh}
        />
      ) : null}

      {snapshot !== null ? (
        <>
          <section className="price-hero">
            <div className="price-hero__top">
              <span className="price-hero__symbol">
                {snapshot.symbol} · {snapshot.timeframe.toUpperCase()}
              </span>
              <span className={`price-hero__change tone-${toneForNumber(change)}`}>
                {formatSignedPercent(change)} 24h
              </span>
            </div>
            <div className="price-hero__row">
              <strong className="price-hero__value">{formatPrice(price)}</strong>
              <span className="price-hero__quote">USDT</span>
            </div>
            <div className="price-hero__meta">
              <span>Máx. {formatPrice(ticker?.highPrice)}</span>
              <span>Mín. {formatPrice(ticker?.lowPrice)}</span>
              <span>Vol. {formatCompact(ticker?.quoteVolume)} USDT</span>
            </div>
          </section>

          <div style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "12px", color: "var(--text-muted)" }}>
            <span className={`live-dot ${isLive ? "" : "live-dot--offline"}`} aria-hidden="true" />
            <span>{connectionLabel}</span>
            {signalStatusLabel ? <span>· Señal {signalStatusLabel.toLowerCase()}</span> : null}
          </div>

          <SignalPanel signal={signal} compact />

          <div className="mini-stats">
            <div>
              <span>RSI</span>
              <strong>{signal?.context.rsi == null ? "—" : signal.context.rsi.toFixed(1)}</strong>
            </div>
            <div>
              <span>ATR</span>
              <strong>
                {signal?.context.atrPercent == null
                  ? "—"
                  : `${signal.context.atrPercent.toFixed(2)}%`}
              </strong>
            </div>
            <div>
              <span>Tendencia</span>
              <strong>{signal === null ? "—" : trendLabel(signal.context.trend)}</strong>
            </div>
          </div>

          {plan === null ? (
            <div className="popup-wait">
              Sin setup operativo. CryptoScope prefiere esperar antes que forzar una entrada.
            </div>
          ) : (
            <div className="popup-plan">
              <div>
                <span>Entrada</span>
                <strong>{formatPrice(plan.entry)}</strong>
              </div>
              <div>
                <span>Stop</span>
                <strong className="tone-negative">{formatPrice(plan.stopLoss)}</strong>
              </div>
              <div>
                <span>Objetivo</span>
                <strong className="tone-positive">{formatPrice(plan.takeProfit)}</strong>
              </div>
              <div>
                <span>R/B</span>
                <strong>1:{plan.riskRewardRatio.toFixed(1)}</strong>
              </div>
            </div>
          )}

          <footer className="popup-footer">
            <span>
              {refreshing ? "Actualizando..." : `Actualizado ${formatTime(lastUpdated)}`}
            </span>
            <div className="popup-footer__actions">
              <button
                type="button"
                className="button button--ghost button--sm"
                onClick={refresh}
                disabled={refreshing}
              >
                Actualizar
              </button>
              <button type="button" className="button button--primary button--sm" onClick={openDashboard}>
                Abrir dashboard
              </button>
            </div>
          </footer>
        </>
      ) : null}
    </div>
  );
}