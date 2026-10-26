import type { RiskSettings, SignalDirection, TradePlan } from "@cryptoscope/shared";

interface TradePlanInput {
  direction: Exclude<SignalDirection, "WAIT">;
  entry: number;
  atr: number;
  risk: RiskSettings;
}

export function buildTradePlan({ direction, entry, atr, risk }: TradePlanInput): TradePlan | null {
  if (!Number.isFinite(entry) || entry <= 0) {
    return null;
  }

  const safeAtr = Number.isFinite(atr) && atr > 0 ? atr : entry * 0.005;
  const riskMultiplier = Math.max(risk.atrStopMultiplier, 0.1);
  const stopDistance = Math.max(safeAtr * riskMultiplier, entry * 0.001);
  const riskRewardRatio = Math.max(risk.riskRewardRatio, 0.1);
  const rewardDistance = stopDistance * riskRewardRatio;
  const riskAmount = Math.max(risk.accountCapital, 0) * (Math.max(risk.riskPercent, 0) / 100);
  const positionSize = stopDistance > 0 ? riskAmount / stopDistance : 0;

  const isLong = direction === "LONG";
  const stopLoss = isLong ? entry - stopDistance : entry + stopDistance;
  const takeProfit = isLong ? entry + rewardDistance : entry - rewardDistance;

  return {
    direction,
    entry,
    stopLoss,
    takeProfit,
    riskDistance: stopDistance,
    rewardDistance,
    riskRewardRatio,
    riskPercent: risk.riskPercent,
    riskAmount,
    positionSize,
  };
}

export function calculateRiskReward(
  entry: number,
  stopLoss: number,
  takeProfit: number,
): number {
  const risk = Math.abs(entry - stopLoss);
  const reward = Math.abs(takeProfit - entry);
  return risk === 0 ? 0 : reward / risk;
}
