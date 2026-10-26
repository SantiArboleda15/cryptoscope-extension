import {
  DEFAULT_BACKTEST_PARAMETERS,
  DEFAULT_INDICATOR_CONFIG,
  type BacktestParameters,
  type BacktestResult,
  type BacktestTrade,
  type Candle,
  type RiskSettings,
  type Timeframe,
  type TradeSignal,
} from "@cryptoscope/shared";
import { computeIndicators } from "./indicators";
import { evaluateSignalAt } from "./signal-engine";
import type { SignalDirection } from "@cryptoscope/shared";

interface OpenPosition {
  direction: Exclude<SignalDirection, "WAIT">;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  quantity: number;
  entryTime: number;
  capitalAtEntry: number;
  barsHeld: number;
}

function emptyResult(
  parameters: BacktestParameters,
  candles: readonly Candle[],
): BacktestResult {
  return {
    parameters,
    trades: [],
    totalTrades: 0,
    wins: 0,
    losses: 0,
    winRate: 0,
    totalReturnPercent: 0,
    profitFactor: 0,
    maxDrawdownPercent: 0,
    finalCapital: parameters.initialCapital,
    startedAt: candles[0]?.openTime ?? 0,
    finishedAt: candles[candles.length - 1]?.closeTime ?? 0,
  };
}

function calculateWarmupBars(): number {
  return (
    Math.max(
      DEFAULT_INDICATOR_CONFIG.emaTrendPeriod,
      DEFAULT_INDICATOR_CONFIG.emaSlowPeriod,
      DEFAULT_INDICATOR_CONFIG.macdSlowPeriod + DEFAULT_INDICATOR_CONFIG.macdSignalPeriod,
      DEFAULT_INDICATOR_CONFIG.atrPeriod,
      30,
    ) + 5
  );
}

export function runBacktest(
  candles: readonly Candle[],
  timeframe: Timeframe,
  overrides: Partial<BacktestParameters> = {},
): BacktestResult {
  const parameters: BacktestParameters = { ...DEFAULT_BACKTEST_PARAMETERS, ...overrides };
  if (candles.length === 0) {
    return emptyResult(parameters, candles);
  }

  const indicators = computeIndicators(candles);
  const warmupBars = calculateWarmupBars();
  const trades: BacktestTrade[] = [];
  const riskSettings: RiskSettings = {
    accountCapital: parameters.initialCapital,
    riskPercent: parameters.riskPercent,
    riskRewardRatio: parameters.riskRewardRatio,
    atrStopMultiplier: parameters.atrStopMultiplier,
    feePercent: parameters.feePercent,
  };

  let capital = parameters.initialCapital;
  let peakCapital = capital;
  let maxDrawdownPercent = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let position: OpenPosition | null = null;

  for (let index = warmupBars; index < candles.length; index += 1) {
    const candle = candles[index];
    if (candle === undefined) {
      continue;
    }

    if (position !== null) {
      position.barsHeld += 1;
      let exitPrice: number | null = null;
      let exitReason: BacktestTrade["exitReason"] | null = null;

      if (position.direction === "LONG") {
        if (candle.low <= position.stopLoss) {
          exitPrice = position.stopLoss;
          exitReason = "STOP_LOSS";
        } else if (candle.high >= position.takeProfit) {
          exitPrice = position.takeProfit;
          exitReason = "TAKE_PROFIT";
        }
      } else {
        if (candle.high >= position.stopLoss) {
          exitPrice = position.stopLoss;
          exitReason = "STOP_LOSS";
        } else if (candle.low <= position.takeProfit) {
          exitPrice = position.takeProfit;
          exitReason = "TAKE_PROFIT";
        }
      }

      if (exitPrice === null && position.barsHeld >= parameters.maxBarsInTrade) {
        exitPrice = candle.close;
        exitReason = "TIME_EXIT";
      }

      if (exitPrice === null && index === candles.length - 1) {
        exitPrice = candle.close;
        exitReason = "END_OF_DATA";
      }

      if (exitPrice !== null && exitReason !== null) {
        const directionMultiplier = position.direction === "LONG" ? 1 : -1;
        const grossPnl = (exitPrice - position.entryPrice) * position.quantity * directionMultiplier;
        const fees =
          (position.entryPrice + exitPrice) *
          position.quantity *
          (Math.max(parameters.feePercent, 0) / 100);
        const pnl = grossPnl - fees;

        if (pnl >= 0) {
          grossProfit += pnl;
        } else {
          grossLoss += Math.abs(pnl);
        }

        capital += pnl;
        trades.push({
          direction: position.direction,
          entryTime: position.entryTime,
          exitTime: candle.closeTime,
          entryPrice: position.entryPrice,
          exitPrice,
          quantity: position.quantity,
          pnl,
          pnlPercent:
            position.capitalAtEntry > 0 ? (pnl / position.capitalAtEntry) * 100 : 0,
          exitReason,
        });

        peakCapital = Math.max(peakCapital, capital);
        const drawdown =
          peakCapital > 0 ? ((peakCapital - capital) / peakCapital) * 100 : 0;
        maxDrawdownPercent = Math.max(maxDrawdownPercent, drawdown);
        position = null;
      }
    }

    if (position === null && index < candles.length - 1 && capital > 0) {
      riskSettings.accountCapital = capital;
      const signal: TradeSignal = evaluateSignalAt(
        candles,
        indicators,
        riskSettings,
        timeframe,
        index,
      );
      const plan = signal.plan;

      if (signal.direction === "WAIT" || plan === null) {
        continue;
      }
      if (signal.confidence < parameters.minConfidence) {
        continue;
      }
      if (parameters.trendFilter) {
        if (signal.direction === "LONG" && signal.context.trend === "BEARISH") {
          continue;
        }
        if (signal.direction === "SHORT" && signal.context.trend === "BULLISH") {
          continue;
        }
      }

      const maxQuantity =
        plan.entry > 0
          ? (capital * Math.max(parameters.maxLeverage, 1)) / plan.entry
          : 0;
      const quantity = Math.min(plan.positionSize, maxQuantity);
      if (quantity <= 0) {
        continue;
      }

      position = {
        direction: signal.direction,
        entryPrice: plan.entry,
        stopLoss: plan.stopLoss,
        takeProfit: plan.takeProfit,
        quantity,
        entryTime: candle.closeTime,
        capitalAtEntry: capital,
        barsHeld: 0,
      };
    }
  }

  const wins = trades.filter((trade) => trade.pnl > 0).length;
  const losses = trades.filter((trade) => trade.pnl < 0).length;
  const totalTrades = trades.length;

  return {
    parameters,
    trades,
    totalTrades,
    wins,
    losses,
    winRate: totalTrades > 0 ? (wins / totalTrades) * 100 : 0,
    totalReturnPercent:
      parameters.initialCapital > 0
        ? ((capital - parameters.initialCapital) / parameters.initialCapital) * 100
        : 0,
    profitFactor:
      grossLoss === 0 ? (grossProfit > 0 ? Number.POSITIVE_INFINITY : 0) : grossProfit / grossLoss,
    maxDrawdownPercent,
    finalCapital: capital,
    startedAt: candles[0]?.openTime ?? 0,
    finishedAt: candles[candles.length - 1]?.closeTime ?? 0,
  };
}
