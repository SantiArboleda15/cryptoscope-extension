import type { MarketAnalysis } from "../analysis/marketAnalysisEngine";
import { formatPrice, formatPercent } from "../utils/format";
import { useState } from "react";

interface MarketAnalysisPanelProps {
  analysis: MarketAnalysis | null;
}

type Tab = "resumen" | "pasando" | "observar" | "riesgos" | "escenario";

const TABS: { key: Tab; label: string }[] = [
  { key: "resumen", label: "Resumen" },
  { key: "pasando", label: "¿Qué está pasando?" },
  { key: "observar", label: "Qué observar" },
  { key: "riesgos", label: "Riesgos" },
  { key: "escenario", label: "Escenario técnico" },
];

const TREND_LABEL: Record<string, { label: string; tone: "positive" | "negative" | "neutral" }> = {
  BULLISH: { label: "ALCISTA", tone: "positive" },
  BEARISH: { label: "BAJISTA", tone: "negative" },
  RANGE: { label: "NEUTRAL", tone: "neutral" },
};

export function MarketAnalysisPanel({ analysis }: MarketAnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("resumen");
  const [scenarioExpanded, setScenarioExpanded] = useState(false);

  if (analysis === null) {
    return (
      <section className="panel analysis-panel">
        <div className="analysis-header">
          <div>
            <span className="eyebrow">Análisis de mercado</span>
            <h2 className="analysis-title">Análisis técnico</h2>
          </div>
          <span className="pill pill--wait">Sin datos suficientes</span>
        </div>
        <div className="panel__content">
          <p className="panel__empty">
            Se necesita un mínimo de 30 velas para generar análisis. Los datos se calcularán
            automáticamente a medida que reciba nuevas velas de Binance.
          </p>
        </div>
      </section>
    );
  }

  const { symbol, timeframe, trend, summary, observations, watchlist, risks, scenario, snapshot } = analysis;
  const trendInfo: { label: string; tone: "positive" | "negative" | "neutral" } =
    TREND_LABEL[trend] ?? TREND_LABEL.RANGE!;
  const toneClass = trendInfo.tone;

  return (
    <section className="panel analysis-panel">
      <div className="analysis-header">
        <div>
          <span className="eyebrow">Análisis de mercado</span>
          <h2 className="analysis-title">Análisis técnico</h2>
          <p className="analysis-context">
            {symbol} · {timeframe.toUpperCase()} · Contexto del mercado
          </p>
        </div>
        <span className={`pill pill--${toneClass}`}>{trendInfo.label}</span>
      </div>

      <div className="analysis-metrics">
        <div className="analysis-metric">
          <span className="analysis-metric__label">Tendencia</span>
          <strong className={`analysis-metric__value tone-${toneClass}`}>{trendInfo.label}</strong>
        </div>
        <div className="analysis-metric">
          <span className="analysis-metric__label">Condiciones</span>
          <strong className="analysis-metric__value">{observations.length}</strong>
        </div>
        <div className="analysis-metric">
          <span className="analysis-metric__label">Niveles a observar</span>
          <strong className="analysis-metric__value">{watchlist.length}</strong>
        </div>
        <div className="analysis-metric">
          <span className="analysis-metric__label">Riesgos</span>
          <strong className="analysis-metric__value tone-negative">{risks.length}</strong>
        </div>
      </div>

      <div className="analysis-tabs" role="tablist" aria-label="Secciones del análisis técnico">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={activeTab === t.key}
            aria-controls={`panel-${t.key}`}
            tabIndex={activeTab === t.key ? 0 : -1}
            className={`analysis-tab ${activeTab === t.key ? "analysis-tab--active" : ""}`}
            onClick={() => setActiveTab(t.key)}
            onKeyDown={(e) => {
              const idx = TABS.findIndex((x) => x.key === t.key);
              if (e.key === "ArrowRight") {
                const next = TABS[(idx + 1) % TABS.length];
                if (next) setActiveTab(next.key);
              } else if (e.key === "ArrowLeft") {
                const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
                if (prev) setActiveTab(prev.key);
              }
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="analysis-content" role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
        {activeTab === "resumen" && (
          <div className="analysis-block">
            <h3 className="analysis-section-title">Resumen del mercado</h3>
            <div className="resumen-metrics">
              <div className="resumen-metric">
                <span className="resumen-metric__label">Precio actual</span>
                <strong className="resumen-metric__value">
                  {snapshot?.price === null || snapshot?.price === undefined ? "—" : formatPrice(snapshot.price)}
                </strong>
              </div>
              <div className="resumen-metric">
                <span className="resumen-metric__label">RSI</span>
                <strong className="resumen-metric__value">
                  {snapshot?.rsi === null || snapshot?.rsi === undefined ? "—" : snapshot.rsi.toFixed(1)}
                </strong>
              </div>
              <div className="resumen-metric">
                <span className="resumen-metric__label">ATR / volatilidad</span>
                <strong className="resumen-metric__value">
                  {snapshot?.atrPercent === null || snapshot?.atrPercent === undefined
                    ? "—"
                    : formatPercent(snapshot.atrPercent)}
                </strong>
              </div>
            </div>
            <p className="analysis-text analysis-summary">{summary}</p>
            {trend === "RANGE" && (
              <div className="lateral-alert" role="alert">
                <span className="lateral-alert__icon" aria-hidden="true">⚠️</span>
                <div>
                  <strong className="lateral-alert__title">Precaución: mercado sin dirección definida</strong>
                  <p className="lateral-alert__text">
                    No existe una tendencia direccional suficientemente clara. Los indicadores pueden presentar señales
                    mixtas. Una ruptura del rango podría cambiar la interpretación del mercado. Conviene esperar
                    confirmación antes de considerar una dirección como establecida.
                  </p>
                </div>
              </div>
            )}
            <p className="analysis-text analysis-text--note">
              Interpretación basada en los indicadores calculados por el motor técnico. No constituye
              asesoramiento financiero.
            </p>
          </div>
        )}

        {activeTab === "pasando" && (
          <div className="analysis-block">
            <div className="analysis-block__head">
              <h3 className="analysis-section-title">¿Qué está pasando?</h3>
              <span className="pill pill--range">{observations.length} condiciones</span>
            </div>
            <ul className="observation-list">
              {observations.map((obs, index) => (
                <li key={index} className="observation-item">
                  <span className="observation__dot" aria-hidden="true" />
                  {obs}
                </li>
              ))}
              {observations.length === 0 && (
                <li className="observation-item observation-item--empty">
                  No hay condiciones técnicas destacables en este momento.
                </li>
              )}
            </ul>
          </div>
        )}

        {activeTab === "observar" && (
          <div className="analysis-block">
            <div className="analysis-block__head">
              <h3 className="analysis-section-title">Qué observar</h3>
              <span className="pill pill--range">{watchlist.length} niveles</span>
            </div>
            <ul className="watchlist-list">
              {watchlist.map((item, index) => (
                <li key={index} className="watchlist-item">
                  <span className="watchlist__dot" aria-hidden="true" />
                  {item}
                </li>
              ))}
              {watchlist.length === 0 && (
                <li className="watchlist-item watchlist-item--empty">
                  No hay niveles de seguimiento definidos en este momento.
                </li>
              )}
            </ul>
          </div>
        )}

        {activeTab === "riesgos" && (
          <div className="analysis-block analysis-block--risks">
            <div className="analysis-block__head">
              <h3 className="analysis-section-title">Riesgos detectados</h3>
              <span className="pill pill--bearish">{risks.length} advertencias</span>
            </div>
            <ul className="risk-list">
              {risks.map((risk, index) => (
                <li key={index} className="risk-item">
                  <span className="risk__dot" aria-hidden="true" />
                  {risk}
                </li>
              ))}
              {risks.length === 0 && (
                <li className="risk-item risk-item--none">
                  <span className="risk__dot risk__dot--none" aria-hidden="true" />
                  No se han detectado riesgos específicos en las condiciones actuales.
                </li>
              )}
            </ul>
            <p className="analysis-text analysis-text--note">
              La ausencia de alertas no garantiza la seguridad de la operación. Revisa siempre la
              volatilidad y el tamaño de la posición.
            </p>
          </div>
        )}

        {activeTab === "escenario" && (
          <div className="analysis-block analysis-block--scenario">
            <h3 className="analysis-section-title">Escenario técnico</h3>
            <div className="scenario-content">
              {scenarioExpanded ? (
                <>
                  <p className="analysis-text">{scenario}</p>
                  <button
                    type="button"
                    className="button button--ghost scenario-toggle"
                    onClick={() => setScenarioExpanded(false)}
                  >
                    Mostrar menos
                  </button>
                </>
              ) : (
                <>
                  <p className="analysis-text scenario-summary">
                    {scenario.slice(0, 220)}
                    {scenario.length > 220 ? "…" : ""}
                  </p>
                  <button
                    type="button"
                    className="button button--ghost scenario-toggle"
                    onClick={() => setScenarioExpanded(true)}
                  >
                    Ver análisis completo
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
