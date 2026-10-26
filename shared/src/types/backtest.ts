import type { SignalDirection } from "./signals";

export interface BacktestParameters {
  initialCapital: number;
  riskPercent: number;
  riskRewardRatio: number;
  atrStopMultiplier: number;
  feePercent: number;
  minConfidence: number;
  trendFilter: boolean;
  maxBarsInTrade: number;
  maxLeverage: number;
}

export interface BacktestTrade {
  direction: Exclude<SignalDirection, "WAIT">;
  entryTime: number;
  exitTime: number;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  pnlPercent: number;
  exitReason: "TAKE_PROFIT" | "STOP_LOSS" | "TIME_EXIT" | "END_OF_DATA";
}

export interface BacktestResult {
  parameters: BacktestParameters;
  trades: BacktestTrade[];
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalReturnPercent: number;
  profitFactor: number;
  maxDrawdownPercent: number;
  finalCapital: number;
  startedAt: number;
  finishedAt: number;
}

export const DEFAULT_BACKTEST_PARAMETERS: BacktestParameters = {
  initialCapital: 1000,
  riskPercent: 1,
  riskRewardRatio: 2,
  atrStopMultiplier: 1.5,
  feePercent: 0.05,
  minConfidence: 60,
  trendFilter: true,
  maxBarsInTrade: 48,
  maxLeverage: 5,
};
