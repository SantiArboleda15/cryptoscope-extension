import type { Timeframe } from "./market";
import type { IndicatorSet } from "./indicators";

export type SignalDirection = "LONG" | "SHORT" | "WAIT";

export type TrendDirection = "BULLISH" | "BEARISH" | "RANGE";

export type VolatilityLevel = "LOW" | "NORMAL" | "HIGH";

export type FactorBias = "BULLISH" | "BEARISH" | "NEUTRAL";

export interface SignalFactor {
  id: string;
  label: string;
  bias: FactorBias;
  weight: number;
  detail: string;
}

export interface MarketContext {
  trend: TrendDirection;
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
  timeframe: Timeframe;
  generatedAt: number;
  factors: SignalFactor[];
  context: MarketContext;
  plan: TradePlan | null;
  indicators: IndicatorSet;
}

export interface RiskSettings {
  accountCapital: number;
  riskPercent: number;
  riskRewardRatio: number;
  atrStopMultiplier: number;
  feePercent: number;
}

export const DEFAULT_RISK_SETTINGS: RiskSettings = {
  accountCapital: 1000,
  riskPercent: 1,
  riskRewardRatio: 2,
  atrStopMultiplier: 1.5,
  feePercent: 0.05,
};
