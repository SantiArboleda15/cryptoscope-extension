import type { Candle, Timeframe, TradeSignal } from "@cryptoscope/shared";
import { formatPercent, formatPrice, formatSignedPercent, toneForNumber, trendLabel } from "../utils/format";

interface MarketContextSectionProps {
  symbol: string;
  timeframe: Timeframe;
  candles: readonly Candle[];
  signal: TradeSignal;
}

function toneForTrend(trend: TradeSignal["context"]["trend"]): "positive" | "negative" | "neutral" {
  if (trend === "BULLISH") return "positive";
  if (trend === "BEARISH") return "negative";
  return "neutral";
}

function nearestLevel(candidates: number[], price: number | null, side: "support" | "resistance"): number | null {
  if (price === null) return null;
  const valid = candidates.filter((value) => (side === "support" ? value < price : value > price));
  if (valid.length === 0) return null;
  return side === "support" ? Math.max(...valid) : Math.min(...valid);
}

export function MarketContextSection({ symbol, timeframe, candles, signal }: MarketContextSectionProps) {
  const context = signal.context;
  const lastCandle = candles[candles.length - 1] ?? null;
  const price = signal.price ?? lastCandle?.close ?? null;

  const recent = candles.slice(-90);
  const swingLows: number[] = [];
  const swingHighs: number[] = [];

  for (let i = 2; i < recent.length - 2; i += 1) {
    const candle = recent[i];
    const before1 = recent[i - 1];
    const before2 = recent[i - 2];
    const after1 = recent[i + 1];
    const after2 = recent[i + 2];
    if (!candle || !before1 || !before2 || !after1 || !after2) continue;

    if (
      candle.low <= before1.low &&
      candle.low <= before2.low &&
      candle.low <= after1.low &&
      candle.low <= after2.low
    ) {
      swingLows.push(candle.low);
    }

    if (
      candle.high >= before1.high &&
      candle.high >= before2.high &&
      candle.high >= after1.high &&
      candle.high >= after2.high
    ) {
      swingHighs.push(candle.high);
    }
  }

  const periodHigh = candles.length > 0 ? Math.max(...candles.map((candle) => candle.high)) : null;
  const periodLow = candles.length > 0 ? Math.min(...candles.map((candle) => candle.low)) : null;

  const support =
    nearestLevel(swingLows, price, "support") ??
    (periodLow !== null && price !== null && periodLow < price ? periodLow : null);
  const resistance =
    nearestLevel(swingHighs, price, "resistance") ??
    (periodHigh !== null && price !== null && periodHigh > price ? periodHigh : null);

  const momentum = context.priceChangePercent;
  const behavior =
    momentum === null
      ? "Sin datos suficientes"
      : momentum > 0.75
        ? "Impulso alcista"
        : momentum < -0.75
          ? "Impulso bajista"
          : "Movimiento lateral";
  const behaviorTone = toneForNumber(momentum);

  const { emaFast, emaSlow, emaTrend } = context;
  let emaState = "Sin datos suficientes";
  let emaTone: "positive" | "negative" | "neutral" = "neutral";

  if (emaFast !== null && emaSlow !== null && emaTrend !== null && price !== null) {
    if (price > emaFast && emaFast > emaSlow && emaSlow > emaTrend) {
      emaState = "Alineación alcista";
      emaTone = "positive";
    } else if (price < emaFast && emaFast < emaSlow && emaSlow < emaTrend) {
      emaState = "Alineación bajista";
      emaTone = "negative";
    } else {
      emaState = "Lectura mixta";
    }
  }

  const rsi = context.rsi;
  const rsiState =
    rsi === null
      ? "Sin datos"
      : rsi >= 70
        ? "Sobrecompra"
        : rsi <= 30
          ? "Sobreventa"
          : rsi > 55
            ? "Fuerza alcista"
            : rsi < 45
              ? "Fuerza bajista"
              : "Neutral";
  const rsiTone = rsi === null ? "neutral" : rsi >= 70 ? "negative" : rsi <= 30 ? "positive" : rsi > 55 ? "positive" : rsi < 45 ? "negative" : "neutral";

  const macd = signal.indicators.macd[signal.indicators.macd.length - 1] ?? null;
  const macdState = macd === null ? "Sin datos" : macd.histogram >= 0 ? "Histograma positivo" : "Histograma negativo";
  const macdTone = macd === null ? "neutral" : toneForNumber(macd.histogram);

  const previousCandles = candles.slice(-21, -1);
  const averageVolume =
    previousCandles.length > 0
      ? previousCandles.reduce((total, candle) => total + candle.volume, 0) / previousCandles.length
      : null;
  const volumeRatio =
    averageVolume !== null && averageVolume > 0 && lastCandle !== null ? lastCandle.volume / averageVolume : null;
  const volumeState =
    volumeRatio === null
      ? "Sin datos"
      : volumeRatio >= 1.2
        ? `Alto · ${volumeRatio.toFixed(1)}×`
        : volumeRatio <= 0.8
          ? `Bajo · ${volumeRatio.toFixed(1)}×`
          : `Normal · ${volumeRatio.toFixed(1)}×`;
  const volumeTone =
    volumeRatio === null || lastCandle === null || volumeRatio < 1.2
      ? "neutral"
      : lastCandle.close >= lastCandle.open
        ? "positive"
        : "negative";

  return (
    <section className="market-context-panel" aria-labelledby="market-context-title">
      <div className="market-context__header">
        <div>
          <span className="eyebrow">Lectura del mercado</span>
          <h2 id="market-context-title">Contexto del mercado</h2>
        </div>
        <div className="market-context__badges">
          <span className="market-context__symbol">
            {symbol} · {timeframe.toUpperCase()}
          </span>
          <span className={`pill pill--${context.trend.toLowerCase()}`}>{trendLabel(context.trend)}</span>
        </div>
      </div>

      <div className="market-context__grid">
        <article className="context-block">
          <h3>Estructura del mercado</h3>
          <dl className="context-list">
            <div className="context-list__row">
              <dt>Tendencia</dt>
              <dd className={`tone-${toneForTrend(context.trend)}`}>{trendLabel(context.trend)}</dd>
            </div>
            <div className="context-list__row">
              <dt>Comportamiento reciente</dt>
              <dd className={`tone-${behaviorTone}`}>
                {behavior} <small>{formatSignedPercent(momentum)}</small>
              </dd>
            </div>
            <div className="context-list__row">
              <dt>Temporalidad</dt>
              <dd>{timeframe.toUpperCase()}</dd>
            </div>
          </dl>
        </article>

        <article className="context-block">
          <h3>Niveles clave</h3>
          <dl className="context-list">
            <div className="context-list__row">
              <dt>Soporte cercano</dt>
              <dd>{formatPrice(support)}</dd>
            </div>
            <div className="context-list__row">
              <dt>Resistencia cercana</dt>
              <dd>{formatPrice(resistance)}</dd>
            </div>
            <div className="context-list__row">
              <dt>Máximo del período</dt>
              <dd className="tone-positive">{formatPrice(periodHigh)}</dd>
            </div>
            <div className="context-list__row">
              <dt>Mínimo del período</dt>
              <dd className="tone-negative">{formatPrice(periodLow)}</dd>
            </div>
          </dl>
        </article>

        <article className="context-block">
          <h3>Confirmación técnica</h3>
          <dl className="context-list">
            <div className="context-list__row">
              <dt>EMAs</dt>
              <dd className={`tone-${emaTone}`}>{emaState}</dd>
            </div>
            <div className="context-list__row">
              <dt>RSI 14</dt>
              <dd className={`tone-${rsiTone}`}>
                {rsi === null ? rsiState : `${formatPercent(rsi, 1)} · ${rsiState}`}
              </dd>
            </div>
            <div className="context-list__row">
              <dt>MACD</dt>
              <dd className={`tone-${macdTone}`}>
                {macdState} {macd === null ? "" : <small>{formatPrice(macd.histogram)}</small>}
              </dd>
            </div>
            <div className="context-list__row">
              <dt>Volumen</dt>
              <dd className={`tone-${volumeTone}`}>{volumeState}</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
