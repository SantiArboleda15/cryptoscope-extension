import { useEffect, useState } from "react";
import {
  DEFAULT_BACKTEST_PARAMETERS,
  type BacktestResult,
  type Candle,
  type RiskSettings,
  type Timeframe,
} from "@cryptoscope/shared";
import { runBacktest } from "../analysis";
import {
  formatDateTime,
  formatPercent,
  formatPrice,
  formatRatio,
  formatSignedPercent,
  toneForNumber,
} from "../utils/format";

interface BacktestPanelProps {
  symbol: string;
  candles: readonly Candle[];
  timeframe: Timeframe;
  risk: RiskSettings;
}

const MIN_BACKTEST_CANDLES = 210;

function exitReasonLabel(reason: BacktestResult["trades"][number]["exitReason"]): string {
  switch (reason) {
    case "TAKE_PROFIT":
      return "Take profit";
    case "STOP_LOSS":
      return "Stop loss";
    case "TIME_EXIT":
      return "Tiempo";
    case "END_OF_DATA":
      return "Fin de datos";
    default:
      return reason;
  }
}

export function BacktestPanel({ symbol, candles, timeframe, risk }: BacktestPanelProps) {
  const [minConfidence, setMinConfidence] = useState(DEFAULT_BACKTEST_PARAMETERS.minConfidence);
  const [maxBarsInTrade, setMaxBarsInTrade] = useState(
    DEFAULT_BACKTEST_PARAMETERS.maxBarsInTrade,
  );
  const [maxLeverage, setMaxLeverage] = useState(DEFAULT_BACKTEST_PARAMETERS.maxLeverage);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [running, setRunning] = useState(false);

  const canRun = candles.length >= MIN_BACKTEST_CANDLES;

  useEffect(() => {
    setResult(null);
  }, [symbol, timeframe]);

  const run = () => {
    setRunning(true);
    window.setTimeout(() => {
      const nextResult = runBacktest(candles, timeframe, {
        initialCapital: risk.accountCapital,
        riskPercent: risk.riskPercent,
        riskRewardRatio: risk.riskRewardRatio,
        atrStopMultiplier: risk.atrStopMultiplier,
        feePercent: risk.feePercent,
        minConfidence,
        maxBarsInTrade,
        maxLeverage,
      });
      setResult(nextResult);
      setRunning(false);
    }, 20);
  };

  const recentTrades = result === null ? [] : result.trades.slice(-8).reverse();

  return (
    <section className="panel backtest-panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">Simulador</span>
          <h2>Backtesting de la estrategia</h2>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={run}
          disabled={!canRun || running}
        >
          {running ? "Simulando..." : "Ejecutar backtest"}
        </button>
      </div>

      <div className="backtest-controls">
        <label className="field field--inline">
          <span className="field__label">Confianza mínima</span>
          <input
            className="field__control"
            type="range"
            min={40}
            max={90}
            step={5}
            value={minConfidence}
            onChange={(event) => setMinConfidence(Number(event.target.value))}
          />
          <strong className="field__value">{minConfidence}%</strong>
        </label>
        <label className="field field--inline">
          <span className="field__label">Máx. velas por operación</span>
          <input
            className="field__control"
            type="number"
            min={5}
            max={500}
            step={1}
            value={maxBarsInTrade}
            onChange={(event) => setMaxBarsInTrade(Number(event.target.value))}
          />
        </label>
        <label className="field field--inline">
          <span className="field__label">Apalancamiento máx.</span>
          <input
            className="field__control"
            type="number"
            min={1}
            max={20}
            step={1}
            value={maxLeverage}
            onChange={(event) => setMaxLeverage(Number(event.target.value))}
          />
        </label>
      </div>

      {!canRun ? (
        <div className="panel-empty">
          Se necesitan al menos {MIN_BACKTEST_CANDLES} velas para simular con la EMA de
          tendencia. Carga un histórico mayor o cambia de temporalidad.
        </div>
      ) : null}

      {result === null ? (
        <div className="panel-empty">
          Ejecuta el simulador para reconstruir la estrategia sobre las velas cargadas.
        </div>
      ) : (
        <>
          <div className="backtest-stats">
            <div>
              <span>Operaciones</span>
              <strong>{result.totalTrades}</strong>
            </div>
            <div>
              <span>Acierto</span>
              <strong>{formatPercent(result.winRate, 1)}</strong>
            </div>
            <div>
              <span>Retorno</span>
              <strong className={`tone-${toneForNumber(result.totalReturnPercent)}`}>
                {formatSignedPercent(result.totalReturnPercent)}
              </strong>
            </div>
            <div>
              <span>Profit factor</span>
              <strong>{formatRatio(result.profitFactor)}</strong>
            </div>
            <div>
              <span>Máx. drawdown</span>
              <strong className="tone-negative">{formatPercent(result.maxDrawdownPercent, 1)}</strong>
            </div>
            <div>
              <span>Capital final</span>
              <strong>{formatPrice(result.finalCapital)}</strong>
            </div>
          </div>

          {recentTrades.length === 0 ? (
            <div className="panel-empty">La estrategia no generó operaciones con estos filtros.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Dirección</th>
                    <th>Entrada</th>
                    <th>Salida</th>
                    <th>Resultado</th>
                    <th>Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTrades.map((trade) => (
                    <tr key={`${trade.entryTime}-${trade.exitTime}`}>
                      <td>
                        <span className={`pill pill--${trade.direction.toLowerCase()}`}>
                          {trade.direction}
                        </span>
                      </td>
                      <td>
                        <div className="table-cell-stack">
                          <strong>{formatPrice(trade.entryPrice)}</strong>
                          <small>{formatDateTime(trade.entryTime)}</small>
                        </div>
                      </td>
                      <td>
                        <div className="table-cell-stack">
                          <strong>{formatPrice(trade.exitPrice)}</strong>
                          <small>{formatDateTime(trade.exitTime)}</small>
                        </div>
                      </td>
                      <td className={`tone-${toneForNumber(trade.pnl)}`}>
                        <div className="table-cell-stack">
                          <strong>{formatSignedPercent(trade.pnlPercent)}</strong>
                          <small>{formatPrice(trade.pnl)} USDT</small>
                        </div>
                      </td>
                      <td>{exitReasonLabel(trade.exitReason)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="disclaimer">
            Simulación sobre el histórico cargado, sin slippage ni financiación. Los
            resultados pasados no garantizan rendimientos futuros.
          </p>
        </>
      )}
    </section>
  );
}
