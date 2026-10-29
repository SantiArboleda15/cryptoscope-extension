import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMarketData } from "../hooks/useMarketData";
import { useSettings } from "../hooks/useSettings";
import { BacktestPanel } from "../components/BacktestPanel";
import { CandlestickChart } from "../components/CandlestickChart";
import { generateMarketAnalysis } from "../analysis/marketAnalysisEngine";
import { MarketAnalysisPanel } from "./MarketAnalysisPanel";
import { MarketContextSection } from "./MarketContextSection";
import { IndicatorPanel } from "../components/IndicatorPanel";
import { MarketContextPanel } from "../components/MarketContextPanel";
import { SelectField } from "../components/SelectField";
import { SettingsPanel } from "../components/SettingsPanel";
import { SignalBadge } from "../components/SignalBadge";
import { SignalPanel } from "../components/SignalPanel";
import { StatCard } from "../components/StatCard";
import { StateMessage } from "../components/StateMessage";
import { TradePlanPanel } from "../components/TradePlanPanel";
import { OperationModule } from "../components/OperationModule";
import { getSymbolOptions, getTimeframeOptions } from "../utils/options";
import {
  formatCompact,
  formatPercent,
  formatPrice,
  formatSignedPercent,
  formatTime,
  toneForNumber,
  trendLabel,
  volatilityLabel,
} from "../utils/format";

export function DashboardApp() {
  const { settings, updateSettings } = useSettings();
  const { snapshot, indicators, signal, loading, refreshing, error, lastUpdated, refresh, connectionState, isLive, lastCandleClosed } =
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

  const connectionLabel =
    connectionState === "connected"
      ? "Conectado (en tiempo real)"
      : connectionState === "reconnecting"
        ? "Reconectando..."
        : connectionState === "connecting"
          ? "Conectando..."
          : "Desconectado";

  const signalStatusLabel =
    signal === null
      ? null
      : lastCandleClosed === false
        ? "Señal provisional (vela abierta)"
        : "Señal confirmada (vela cerrada)";

  const signalStatusShort =
    signal === null ? null : lastCandleClosed === false ? "Provisional" : "Confirmada";

  const marketAnalysis = useMemo(() => {
    if (snapshot === null || indicators === null || snapshot.candles.length < 30) {
      return null;
    }
    return generateMarketAnalysis(
      snapshot.symbol,
      snapshot.timeframe,
      snapshot.candles,
      indicators,
      {
        accountCapital: settings.risk.accountCapital,
        riskPercent: settings.risk.riskPercent,
        riskRewardRatio: settings.risk.riskRewardRatio,
        atrStopMultiplier: settings.risk.atrStopMultiplier,
        feePercent: settings.risk.feePercent,
      },
    );
  }, [snapshot, indicators, settings]);

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark">
            <img src="/icons/cryptoscope-logo.png" alt="CryptoScope" />
          </span>
          <span className="brand__text">
            <strong>CryptoScope</strong>
            <small>Análisis técnico en tiempo real</small>
          </span>
        </div>

        <div className="topbar__controls">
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
            className="button button--ghost topbar__refresh"
            onClick={refresh}
            disabled={refreshing || loading}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M20 11a8 8 0 1 0-2.34 5.66M20 4v7h-7" />
            </svg>
            <span>{refreshing ? "Actualizando..." : "Actualizar"}</span>
          </button>
          <a className="button button--primary topbar__academy" href="academy.html">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
              <path d="M8 7h8M8 11h6" />
            </svg>
            <span>Academy</span>
          </a>
        </div>

        <div className={`topbar__status ${isLive ? "topbar__status--live" : "topbar__status--offline"}`}>
          <span className={`live-dot ${isLive ? "" : "live-dot--offline"}`} aria-hidden="true" />
          <span className="topbar__status-text">
            <strong>{connectionLabel}</strong>
            <small>{lastUpdated === null ? "Esperando datos" : `Actualizado ${formatTime(lastUpdated)}`}</small>
          </span>
        </div>
      </header>

      <main className="dashboard-main">
        {error !== null ? <div className="banner banner--error">{error}</div> : null}

        {loading && snapshot === null ? (
          <StateMessage
            kind="loading"
            title="Cargando datos de mercado"
            description="Conectando con Binance Futures en tiempo real."
          />
        ) : null}

        {!loading && snapshot === null && error === null ? (
          <StateMessage
            kind="empty"
            title="Sin datos"
            description="No se recibieron velas para este símbolo y temporalidad."
            actionLabel="Reintentar"
            onAction={refresh}
          />
        ) : null}

        {snapshot !== null && indicators !== null && signal !== null ? (
          <>
            <section className="stats-grid stats-grid--large stats-grid--dashboard" aria-label="Resumen del mercado">
              <StatCard
                label={`${snapshot.symbol} · ${snapshot.timeframe.toUpperCase()}`}
                value={
                  <>
                    {formatPrice(price)} <small>USDT</small>
                  </>
                }
                hint={
                  <span className={`tone-${toneForNumber(change)}`}>
                    {formatSignedPercent(change)} en 24h
                  </span>
                }
                tone={change !== null && change >= 0 ? "positive" : change !== null ? "negative" : "neutral"}
              />
              <StatCard
                label="Señal técnica"
                value={<SignalBadge direction={signal.direction} size="lg" />}
                hint={signalStatusLabel ? signalStatusLabel : `Convicción ${signal.confidence}%`}
                tone={signal.direction === "LONG" ? "positive" : signal.direction === "SHORT" ? "negative" : "neutral"}
              />
              <StatCard
                label="Tendencia del mercado"
                value={trendLabel(signal.context.trend)}
                hint={
                  signal.context.trend === "RANGE"
                    ? "Señales mixtas: EMAs y precio sin alinear"
                    : `EMA 200 ${formatPrice(signal.context.emaTrend)}`
                }
                tone={
                  signal.context.trend === "BULLISH"
                    ? "positive"
                    : signal.context.trend === "BEARISH"
                      ? "negative"
                      : "neutral"
                }
              />
              <StatCard
                label="Volatilidad (ATR)"
                value={volatilityLabel(signal.context.volatility)}
                hint={`ATR ${signal.context.atrPercent === null ? "—" : formatPercent(signal.context.atrPercent)}`}
                tone={signal.context.volatility === "HIGH" ? "negative" : "neutral"}
              />
              <StatCard
                label="Volumen 24h"
                value={`${formatCompact(ticker?.quoteVolume)} USDT`}
                hint={`Máx. ${formatPrice(ticker?.highPrice)} · Mín. ${formatPrice(ticker?.lowPrice)}`}
              />
            </section>

            {signal.context.trend === "RANGE" && (
              <div className="lateral-alert lateral-alert--dashboard" role="alert">
                <span className="lateral-alert__icon" aria-hidden="true">⚠️</span>
                <div>
                  <strong className="lateral-alert__title">MERCADO LATERAL — SEÑAL CON INCERTIDUMBRE</strong>
                  <p className="lateral-alert__text">
                    El mercado no presenta una dirección claramente definida. La señal actual puede cambiar y
                    tiene mayor incertidumbre. Espera una confirmación del movimiento antes de tomar decisiones.
                  </p>
                </div>
              </div>
            )}

            <section className="dashboard-grid dashboard-grid--main dashboard-grid--cockpit">
              <div className="panel chart-panel chart-panel--large">
                <div className="panel__header panel__header--chart">
                  <div className="chart-panel__title">
                    <span className="eyebrow">Mercado en vivo</span>
                    <h2>
                      {snapshot.symbol}
                      <span className="chart-panel__timeframe">{snapshot.timeframe.toUpperCase()}</span>
                    </h2>
                  </div>
                  <div className="chart-panel__meta">
                    <span className="chart-meta">
                      <span className="chart-meta__label">Velas</span>
                      {snapshot.candles.length}
                    </span>
                    <span className="chart-meta">
                      <span className="chart-meta__label">Último cierre</span>
                      {formatPrice(signal.price)}
                    </span>
                    {signalStatusShort ? (
                      <span
                        className={`chart-meta chart-meta--status ${lastCandleClosed === false ? "chart-meta--provisional" : "chart-meta--confirmed"}`}
                        title={signalStatusLabel ?? undefined}
                      >
                        {signalStatusShort}
                      </span>
                    ) : null}
                  </div>
                </div>
                <CandlestickChart candles={snapshot.candles} indicators={indicators} />
                <div className="chart-panel__footer">
                  <span>Binance Futures · {snapshot.candles.length} velas · {snapshot.timeframe.toUpperCase()}</span>
                  <span>{lastUpdated === null ? "Sin actualización" : `Actualizado ${formatTime(lastUpdated)}`}</span>
                </div>
              </div>

              <aside className="side-stack side-stack--right">
                <SignalPanel signal={signal} />
                <TradePlanPanel signal={signal} />
              </aside>
            </section>

            <MarketContextSection
              symbol={snapshot.symbol}
              timeframe={snapshot.timeframe}
              candles={snapshot.candles}
              signal={signal}
            />

            <section className="analysis-section-row">
              <MarketAnalysisPanel analysis={marketAnalysis} />
            </section>

            <OperationModule
              signal={signal}
              price={price}
              trend={signal?.context?.trend ?? null}
              symbol={snapshot.symbol}
              timeframe={snapshot.timeframe}
              connectionState={connectionState}
              isLive={isLive}
            />

            <BacktestPanel
              symbol={snapshot.symbol}
              candles={snapshot.candles}
              timeframe={snapshot.timeframe}
              risk={settings.risk}
            />
</>
        ) : null}
      </main>

      <footer className="app-footer">
        <span>
          CryptoScope · Datos públicos de Binance Futures. Análisis técnico educativo, no es
          asesoramiento financiero.
        </span>
        <span>v0.1.0</span>
      </footer>
    </div>
  );
}
