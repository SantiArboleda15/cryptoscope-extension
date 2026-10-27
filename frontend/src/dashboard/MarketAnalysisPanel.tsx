import type { MarketAnalysis } from "../analysis/marketAnalysisEngine";

interface MarketAnalysisPanelProps {
  analysis: MarketAnalysis | null;
}

export function MarketAnalysisPanel({ analysis }: MarketAnalysisPanelProps) {
  if (analysis === null) {
    return (
      <section className="panel">
        <div className="panel__header">
          <div>
            <span className="eyebrow">Análisis de Mercado</span>
            <h2>Análisis técnico</h2>
          </div>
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

  const {
    symbol,
    timeframe,
    trend,
    summary,
    observations,
    watchlist,
    risks,
    scenario,
  } = analysis;

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">Análisis de Mercado</span>
          <h2>Análisis técnico</h2>
        </div>
      </div>

      <div className="analysis-section">
        {/* Bloque A: Resumen del mercado */}
        <div className="analysis-block">
          <h3>Resumen del mercado</h3>
          <p>{summary}</p>
        </div>

        {/* Bloque B: ¿Qué está pasando? */}
        <div className="analysis-block">
          <h3>¿Qué está pasando?</h3>
          <ul>
            {observations.map((obs: string, index: number) => (
              <li key={index}>{obs}</li>
            ))}
          </ul>
        </div>

        {/* Bloque C: Qué conviene observar */}
        <div className="analysis-block">
          <h3>Qué conviene observar</h3>
          <ul>
            {watchlist.map((item: string, index: number) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Bloque D: Riesgos detectados */}
        <div className="analysis-block">
          <h3>Riesgos detectados</h3>
          <ul>
            {risks.map((risk: string, index: number) => (
              <li key={index}>{risk}</li>
            ))}
          </ul>
        </div>

        {/* Bloque E: Escenario técnico */}
        <div className="analysis-block">
          <h3>Escenario técnico</h3>
          <p>{scenario}</p>
        </div>
      </div>
    </section>
  );
}