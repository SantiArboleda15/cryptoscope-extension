import type { Candle, NullableSeries } from "@cryptoscope/shared";

/** Módulo 1: Fundamentos del Gráfico */
export type Timeframe = "1m" | "5m" | "15m" | "1h" | "4h" | "1d";

export interface CandleData {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}

export function parseCandle(raw: readonly [number, number, number, number, number, number, number]): CandleData {
  return {
    openTime: raw[0],
    open: raw[1],
    high: raw[2],
    low: raw[3],
    close: raw[4],
    volume: raw[5],
    closeTime: raw[6],
  };
}

/** Módulo 2: Medias Móviles Exponenciales (EMA) */
export type EmaPeriod = number;

export interface EmaResult {
  current: number | null;
  previous: number | null;
  trend: "BULLISH" | "BEARISH" | "NEUTRAL";
}

export function calculateEma(values: readonly number[], period: EmaPeriod): NullableSeries {
  const result: NullableSeries = new Array(values.length).fill(null);
  if (period <= 0 || values.length < period) {
    return result;
  }

  let sum = 0;
  for (let index = 0; index < period; index += 1) {
    sum += values[index] ?? 0;
  }

  let previous = sum / period;
  result[period - 1] = previous;
  const multiplier = 2 / (period + 1);

  for (let index = period; index < values.length; index += 1) {
    const value = values[index];
    if (value === undefined) {
      continue;
    }
    previous = value * multiplier + previous * (1 - multiplier);
    result[index] = previous;
  }

  return result;
}

export function getEmaTrend(series: NullableSeries): "BULLISH" | "BEARISH" | "NEUTRAL" {
  const last = lastDefinedValue(series);
  if (last === null) return "NEUTRAL";
  const prev = lastDefinedValue(series.slice(0, -1));
  if (prev === null) return "NEUTRAL";
  return last > prev ? "BULLISH" : last < prev ? "BEARISH" : "NEUTRAL";
}

function lastDefinedValue(series: NullableSeries): number | null {
  for (let index = series.length - 1; index >= 0; index -= 1) {
    const value = series[index];
    if (value !== null && value !== undefined) {
      return value;
    }
  }
  return null;
}

/** Módulo 3: Índice de Fuerza Relativa (RSI) */
export type RsiPeriod = number;

export interface RsiResult {
  current: number | null;
  overbought: boolean;
  oversold: boolean;
}

export function calculateRsi(values: readonly number[], period: RsiPeriod = 14): NullableSeries {
  const result: NullableSeries = new Array(values.length).fill(null);
  if (period <= 0 || values.length <= period) {
    return result;
  }

  let gains = 0;
  let losses = 0;
  for (let index = 1; index <= period; index += 1) {
    const current = values[index];
    const previous = values[index - 1];
    if (current === undefined || previous === undefined) {
      continue;
    }
    const change = current - previous;
    if (change >= 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;
  result[period] = rsiFromAverages(averageGain, averageLoss);

  for (let index = period + 1; index < values.length; index += 1) {
    const current = values[index];
    const previous = values[index - 1];
    if (current === undefined || previous === undefined) {
      continue;
    }
    const change = current - previous;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;
    averageGain = (averageGain * (period - 1) + gain) / period;
    averageLoss = (averageLoss * (period - 1) + loss) / period;
    result[index] = rsiFromAverages(averageGain, averageLoss);
  }

  return result;
}

function rsiFromAverages(averageGain: number, averageLoss: number): number {
  if (averageGain === 0 && averageLoss === 0) {
    return 50;
  }
  if (averageLoss === 0) {
    return 100;
  }
  const relativeStrength = averageGain / averageLoss;
  return 100 - 100 / (1 + relativeStrength);
}

export function getRsiValue(series: NullableSeries, overboughtThreshold: number = 70, oversoldThreshold: number = 30): RsiResult {
  const last = lastDefinedValue(series);
  if (last === null) {
    return { current: null, overbought: false, oversold: false };
  }
  return {
    current: last,
    overbought: last > overboughtThreshold,
    oversold: last < oversoldThreshold,
  };
}

/** Módulo 4: Convergencia/Divergencia de Medias Móviles (MACD) */
export interface MacdResult {
  macdLine: number | null;
  signalLine: number | null;
  histogram: number | null;
}

export function macd(
  values: readonly number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9,
): MacdResult {
  const fastEma = calculateEma(values, fastPeriod);
  const slowEma = calculateEma(values, slowPeriod);

  const macdLine: number[] = [];
  const signalLine: number[] = [];
  const histogram: number[] = [];

  for (let i = 0; i < values.length; i += 1) {
    const macdVal = fastEma[i] ?? 0 - (slowEma[i] ?? 0);
    macdLine[i] = macdVal;
  }

  // Signal line = EMA of MACD line
  const signal = calculateEma(macdLine, signalPeriod);

  for (let i = 0; i < macdLine.length; i += 1) {
    histogram[i] = (macdLine[i] ?? 0) - (signal[i] ?? 0);
  }

  return {
    macdLine: lastDefinedValue(macdLine) ?? null,
    signalLine: lastDefinedValue(signal) ?? null,
    histogram: lastDefinedValue(histogram) ?? null,
  };
}

/** Módulo 5: Análisis de Volumen y Volatilidad */
export type VolatilityLevel = "LOW" | "NORMAL" | "HIGH";

export interface VolumeAnalysis {
  averageVolume: number;
  currentVolume: number;
  volumeChangePercent: number;
  volatility: VolatilityLevel;
}

export function analyzeVolumeAndVolatility(
  candles: readonly Candle[],
  period: number = 20,
): VolumeAnalysis {
  const closes = candles.map((c) => c.close);
  const volumes = candles.map((c) => c.volume);

  // Average volume over period
  let avgVol = 0;
  const volCount = Math.min(period, volumes.length);
  for (let i = 0; i < volCount; i += 1) {
    const v = volumes[volumes.length - 1 - i];
    avgVol += v ?? 0;
  }
  avgVol /= volCount;

  const currentVolume = volumes[volumes.length - 1] ?? 0;
  const prevVolume = volumes[volumes.length - 2] ?? 0;
  const volumeChangePercent = avgVol > 0 ? ((currentVolume - prevVolume) / avgVol) * 100 : 0;

  // Volatility using ATR-like calculation
  let totalRange = 0;
  const start = Math.max(1, candles.length - period);
  for (let i = start; i < candles.length; i += 1) {
    const candle = candles[i] as Candle;
    totalRange += candle.high - candle.low;
  }
  const avgRange = totalRange / Math.max(1, candles.length - start);
  const lastClose = closes[closes.length - 1] ?? 0;
  const lastCandle = candles[candles.length - 1] as Candle;
  const lastOpen = lastCandle.open;
  const priceChangePercent = ((lastClose - lastOpen) / lastOpen) * 100;

  let volatility: VolatilityLevel = "NORMAL";
  if (avgRange > lastClose * 0.02) volatility = "HIGH";
  else if (avgRange < lastClose * 0.005) volatility = "LOW";

  return {
    averageVolume: avgVol,
    currentVolume,
    volumeChangePercent,
    volatility,
  };
}

/** Módulo 6: Análisis Inteligente de Mercado */
export type SignalDirection = "LONG" | "SHORT" | "WAIT";

export interface SignalFactor {
  id: string;
  label: string;
  bias: "BULLISH" | "BEARISH" | "NEUTRAL";
  weight: number;
  detail: string;
}

export interface MarketContext {
  trend: "BULLISH" | "BEARISH" | "RANGE";
  volatility: VolatilityLevel;
  rsi: number | null;
  atrPercent: number | null;
  emaFast: number | null;
  emaSlow: number | null;
  emaTrend: number | null;
  priceChangePercent: number | null;
  summary: string;
}

export interface TradePlan {
  direction: Exclude<SignalDirection, "WAIT">;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  riskDistance: number;
  rewardDistance: number;
  riskRewardRatio: number;
  riskPercent: number;
  riskAmount: number;
  positionSize: number;
}

export interface TradeSignal {
  direction: SignalDirection;
  score: number;
  confidence: number;
  price: number;
  timeframe: string;
  generatedAt: number;
  factors: SignalFactor[];
  context: MarketContext;
  plan: TradePlan | null;
  indicators: {
    emaFast: number | null;
    emaSlow: number | null;
    rsi: number | null;
    atrPercent: number | null;
  };
}

/** Helper para generar señales */
export function generateSignal(
  context: MarketContext,
  factors: SignalFactor[],
  riskRewardRatio: number = 2,
): TradeSignal {
  const score = factors.reduce((acc, f) => acc + (f.bias === "BULLISH" ? f.weight : f.bias === "BEARISH" ? -f.weight : 0), 0);
  const direction: SignalDirection = score > 0 ? "LONG" : score < 0 ? "SHORT" : "WAIT";
  const confidence = Math.min(Math.abs(score) / 10, 100);

  return {
    direction,
    score,
    confidence,
    price: context.emaFast ?? context.emaSlow ?? 0,
    timeframe: "1h",
    generatedAt: Date.now(),
    factors,
    context,
    plan: direction !== "WAIT" ? buildTradePlan(context, riskRewardRatio) : null,
    indicators: {
      emaFast: context.emaFast,
      emaSlow: context.emaSlow,
      rsi: context.rsi,
      atrPercent: context.atrPercent,
    },
  };
}

function buildTradePlan(context: MarketContext, riskRewardRatio: number): TradePlan {
  const accountCapital = 1000;
  const riskPercent = 1;
  const atr = context.atrPercent ?? 1;
  const entry = context.emaFast ?? 0;
  const trend = context.trend;

  let stopLoss: number;
  let takeProfit: number;
  let direction: Exclude<SignalDirection, "WAIT">;

  if (trend === "BULLISH") {
    direction = "LONG";
    stopLoss = entry - (atr * 1.5);
    takeProfit = entry + (atr * riskRewardRatio);
  } else {
    direction = "SHORT";
    stopLoss = entry + (atr * 1.5);
    takeProfit = entry - (atr * riskRewardRatio);
  }

  const riskDistance = Math.abs(entry - stopLoss);
  const rewardDistance = Math.abs(takeProfit - entry);
  const actualRiskReward = rewardDistance / riskDistance || 1;
  const riskAmount = accountCapital * (riskPercent / 100);
  const positionSize = riskAmount / riskDistance;

  return {
    direction,
    entry,
    stopLoss,
    takeProfit,
    riskDistance,
    rewardDistance,
    riskRewardRatio: actualRiskReward,
    riskPercent,
    riskAmount,
    positionSize,
  };
}

/** Módulo 7: Plan Táctico */
export interface TacticPlan {
  symbol: string;
  timeframe: string;
  trend: "BULLISH" | "BEARISH" | "RANGE";
  entryZone: { min: number; max: number };
  stopLoss: number;
  takeProfit: number;
  riskRewardRatio: number;
  observationPoints: string[];
  riskNotes: string[];
}

export function generateTacticPlan(
  context: MarketContext,
  signal: TradeSignal,
): TacticPlan {
  const entryZone: { min: number; max: number } = { min: 0, max: 0 };
  const atr = context.atrPercent ?? 1;
  const lastPrice = context.emaFast ?? 0;

  if (signal.direction === "LONG") {
    entryZone.min = lastPrice - atr;
    entryZone.max = lastPrice + atr;
    return {
      symbol: "UNKNOWN",
      timeframe: "1h",
      trend: context.trend,
      entryZone,
      stopLoss: entryZone.min - atr * 1.5,
      takeProfit: lastPrice + atr * 2,
      riskRewardRatio: 2,
      observationPoints: ["Confirmación RSI", "Resistencia próxima"],
      riskNotes: ["Volatilidad ATR alta", "Cambio de tendencia repentino"],
    };
  } else {
    entryZone.min = lastPrice - atr;
    entryZone.max = lastPrice + atr;
    return {
      symbol: "UNKNOWN",
      timeframe: "1h",
      trend: context.trend,
      entryZone,
      stopLoss: entryZone.max + atr * 1.5,
      takeProfit: lastPrice - atr * 2,
      riskRewardRatio: 2,
      observationPoints: ["Confirmación RSI", "Soporte próximo"],
      riskNotes: ["Volatilidad ATR alta", "Falso rompimiento"],
    };
  }
}

/** Exportaciones consolidadas - tipos ya definidos en el archivo */
export type {
  // Timeframe, EmaPeriod, RsiPeriod, VolatilityLevel y SignalDirection ya están definidos arriba
  // Exclude no se puede exportar de este módulo (es de TypeScript built-in)
};

/** Helper interno de formateo */
function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined || !Number.isFinite(num)) return "—";
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export { formatNumber };