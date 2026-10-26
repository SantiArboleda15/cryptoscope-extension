import type {
  Candle,
  FactorBias,
  IndicatorConfig,
  IndicatorSet,
  RiskSettings,
  SignalDirection,
  SignalFactor,
  TradeSignal,
  Timeframe,
} from "@cryptoscope/shared";
import { DEFAULT_INDICATOR_CONFIG } from "@cryptoscope/shared";
import { computeIndicators } from "./indicators";
import { evaluateMarketContext } from "./context";
import { buildTradePlan } from "./risk";

const LONG_SCORE_THRESHOLD = 35;
const MIN_CANDLES = 30;

interface SignalOptions {
  threshold?: number;
  minimumCandles?: number;
}

interface FactorDraft {
  factor: SignalFactor;
  signedScore: number;
}

function createFactor(
  id: string,
  label: string,
  bias: FactorBias,
  weight: number,
  detail: string,
): FactorDraft {
  const signedScore = bias === "BULLISH" ? weight : bias === "BEARISH" ? -weight : 0;
  return {
    factor: { id, label, bias, weight, detail },
    signedScore,
  };
}

export function evaluateSignalAt(
  candles: readonly Candle[],
  indicators: IndicatorSet,
  risk: RiskSettings,
  timeframe: Timeframe,
  index = candles.length - 1,
  options: SignalOptions = {},
): TradeSignal {
  const candle = candles[index];
  if (candle === undefined) {
    throw new Error("No hay velas para calcular la señal.");
  }

  const longThreshold = Math.abs(options.threshold ?? LONG_SCORE_THRESHOLD);
  const shortThreshold = -longThreshold;
  const minimumCandles = options.minimumCandles ?? MIN_CANDLES;
  const close = candle.close;
  const emaFast = indicators.emaFast[index] ?? null;
  const emaSlow = indicators.emaSlow[index] ?? null;
  const emaTrend = indicators.emaTrend[index] ?? null;
  const rsiValue = indicators.rsi[index] ?? null;
  const macdValue = indicators.macd[index] ?? null;
  const atrValue = indicators.atr[index] ?? null;
  const momentum = (() => {
    const previous = candles[Math.max(0, index - 10)];
    if (previous === undefined || previous.close === 0) {
      return null;
    }
    return ((close - previous.close) / previous.close) * 100;
  })();

  const drafts: FactorDraft[] = [];

  if (emaFast !== null && emaSlow !== null) {
    const bias: FactorBias = emaFast > emaSlow ? "BULLISH" : emaFast < emaSlow ? "BEARISH" : "NEUTRAL";
    drafts.push(
      createFactor(
        "ema-cross",
        "Cruce de EMAs",
        bias,
        30,
        bias === "BULLISH"
          ? "La EMA rápida está por encima de la EMA lenta."
          : bias === "BEARISH"
            ? "La EMA rápida está por debajo de la EMA lenta."
            : "Las EMAs están solapadas.",
      ),
    );
  } else {
    drafts.push(createFactor("ema-cross", "Cruce de EMAs", "NEUTRAL", 0, "Datos insuficientes."));
  }

  if (emaTrend !== null) {
    const bias: FactorBias = close > emaTrend ? "BULLISH" : close < emaTrend ? "BEARISH" : "NEUTRAL";
    drafts.push(
      createFactor(
        "trend-ema",
        "Precio vs EMA de tendencia",
        bias,
        20,
        bias === "BULLISH"
          ? "El precio cotiza por encima de la EMA de tendencia."
          : bias === "BEARISH"
            ? "El precio cotiza por debajo de la EMA de tendencia."
            : "El precio está pegado a la EMA de tendencia.",
      ),
    );
  } else {
    drafts.push(
      createFactor("trend-ema", "Precio vs EMA de tendencia", "NEUTRAL", 0, "Datos insuficientes."),
    );
  }

  if (macdValue !== null) {
    const bias: FactorBias =
      macdValue.histogram > 0 ? "BULLISH" : macdValue.histogram < 0 ? "BEARISH" : "NEUTRAL";
    drafts.push(
      createFactor(
        "macd",
        "Histograma MACD",
        bias,
        20,
        bias === "BULLISH"
          ? "El MACD muestra impulso positivo."
          : bias === "BEARISH"
            ? "El MACD muestra impulso negativo."
            : "El MACD está plano.",
      ),
    );
  } else {
    drafts.push(createFactor("macd", "Histograma MACD", "NEUTRAL", 0, "Datos insuficientes."));
  }

  if (rsiValue !== null) {
    const bias: FactorBias = rsiValue > 55 ? "BULLISH" : rsiValue < 45 ? "BEARISH" : "NEUTRAL";
    drafts.push(
      createFactor(
        "rsi",
        "RSI",
        bias,
        15,
        `RSI en ${rsiValue.toFixed(1)} (${bias === "BULLISH" ? "presión compradora" : bias === "BEARISH" ? "presión vendedora" : "zona neutral"}).`,
      ),
    );
  } else {
    drafts.push(createFactor("rsi", "RSI", "NEUTRAL", 0, "Datos insuficientes."));
  }

  if (momentum !== null) {
    const bias: FactorBias =
      momentum > 0.15 ? "BULLISH" : momentum < -0.15 ? "BEARISH" : "NEUTRAL";
    drafts.push(
      createFactor(
        "momentum",
        "Momentum de precio",
        bias,
        15,
        `Variación de ${momentum.toFixed(2)}% en las últimas 10 velas.`,
      ),
    );
  } else {
    drafts.push(
      createFactor("momentum", "Momentum de precio", "NEUTRAL", 0, "Datos insuficientes."),
    );
  }

  const availableWeight = drafts.reduce((total, draft) => total + draft.factor.weight, 0);
  const rawScore = drafts.reduce((total, draft) => total + draft.signedScore, 0);
  const score = availableWeight > 0 ? (rawScore / availableWeight) * 100 : 0;

  let direction: SignalDirection = "WAIT";
  if (candles.length >= minimumCandles && index >= minimumCandles - 1) {
    if (score >= longThreshold) {
      direction = "LONG";
    } else if (score <= shortThreshold) {
      direction = "SHORT";
    }
  }

  const confidence =
    direction === "WAIT"
      ? Math.round(Math.max(0, Math.min(100, 100 - Math.abs(score))))
      : Math.round(Math.max(0, Math.min(100, Math.abs(score))));

  const plan =
    direction === "WAIT"
      ? null
      : buildTradePlan({
          direction,
          entry: close,
          atr: atrValue ?? close * 0.005,
          risk,
        });

  return {
    direction,
    score: Math.round(score * 100) / 100,
    confidence,
    price: close,
    timeframe,
    generatedAt: Date.now(),
    factors: drafts.map((draft) => draft.factor),
    context: evaluateMarketContext(candles, indicators, index),
    plan,
    indicators,
  };
}

export function evaluateSignal(
  candles: readonly Candle[],
  risk: RiskSettings,
  timeframe: Timeframe,
  config: IndicatorConfig = DEFAULT_INDICATOR_CONFIG,
): TradeSignal {
  const indicators = computeIndicators(candles, config);
  return evaluateSignalAt(candles, indicators, risk, timeframe);
}
