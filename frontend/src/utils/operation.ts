export type Direction = "LONG" | "SHORT";

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateOperation({
  direction,
  entry,
  tp,
  sl,
  maxRisk,
}: {
  direction: Direction;
  entry: string;
  tp: string;
  sl: string;
  maxRisk: string;
}): ValidationResult {
  const entryN = Number(entry);
  const tpN = Number(tp);
  const slN = Number(sl);
  const maxRiskN = maxRisk === "" ? null : Number(maxRisk);
  const errors: Record<string, string> = {};

  if (entry === "" || !Number.isFinite(entryN) || entryN <= 0) {
    errors.entry = "Introduce un precio de entrada válido y mayor que cero.";
  }
  if (tp === "" || !Number.isFinite(tpN) || tpN <= 0) {
    errors.tp = "Introduce un Take Profit válido y mayor que cero.";
  } else if (entryN > 0 && Number.isFinite(entryN)) {
    if (direction === "LONG" && tpN <= entryN) errors.tp = "El TP debe estar por encima de la entrada (LONG).";
    if (direction === "SHORT" && tpN >= entryN) errors.tp = "El TP debe estar por debajo de la entrada (SHORT).";
  }
  if (sl === "" || !Number.isFinite(slN) || slN <= 0) {
    errors.sl = "Introduce un Stop Loss válido y mayor que cero.";
  } else if (entryN > 0 && Number.isFinite(entryN)) {
    if (direction === "LONG" && slN >= entryN) errors.sl = "El SL debe estar por debajo de la entrada (LONG).";
    if (direction === "SHORT" && slN <= entryN) errors.sl = "El SL debe estar por encima de la entrada (SHORT).";
  }
  if (entryN > 0 && slN > 0 && tpN > 0 && tpN === slN) {
    errors.tp = "TP y SL no pueden coincidir.";
    errors.sl = "TP y SL no pueden coincidir.";
  }
  if (maxRisk !== "" && (!Number.isFinite(maxRiskN) || (maxRiskN !== null && maxRiskN < 0))) {
    errors.maxRisk = "El riesgo máximo debe ser un número válido.";
  }

  return {
    valid: Object.keys(errors).length === 0 && entryN > 0 && tpN > 0 && slN > 0,
    errors,
  };
}

export interface MetricsResult {
  riskDistance: number | null;
  rewardDistance: number | null;
  rr: number | null;
  riskPct: number | null;
  rewardPct: number | null;
  qty: number | null;
  gainEst: number | null;
  lossEst: number | null;
}

export function computeOperationMetrics({
  entry,
  tp,
  sl,
  maxRisk,
}: {
  entry: number;
  tp: number;
  sl: number;
  maxRisk: number | null;
}): MetricsResult {
  const riskDistance = entry > 0 && sl > 0 ? Math.abs(entry - sl) : null;
  const rewardDistance = entry > 0 && tp > 0 ? Math.abs(tp - entry) : null;
  const rr = riskDistance && rewardDistance && riskDistance > 0 ? rewardDistance / riskDistance : null;
  const riskPct = entry > 0 && riskDistance ? (riskDistance / entry) * 100 : null;
  const rewardPct = entry > 0 && rewardDistance ? (rewardDistance / entry) * 100 : null;
  const qty = maxRisk !== null && maxRisk > 0 && riskDistance && riskDistance > 0 ? maxRisk / riskDistance : null;
  const gainEst = qty !== null && rewardDistance ? qty * rewardDistance : null;
  const lossEst = qty !== null && riskDistance ? qty * riskDistance : null;
  return { riskDistance, rewardDistance, rr, riskPct, rewardPct, qty, gainEst, lossEst };
}

export interface TpSlDetection {
  tpHit: boolean;
  slHit: boolean;
}

export function detectTpSl({
  direction,
  entry,
  tp,
  sl,
  price,
}: {
  direction: Direction;
  entry: number;
  tp: number;
  sl: number;
  price: number;
}): TpSlDetection {
  const isLong = direction === "LONG";
  const tpHit = isLong ? price >= tp : price <= tp;
  const slHit = isLong ? price <= sl : price >= sl;
  return { tpHit, slHit };
}

export function qualityColor(score: number, insufficient: boolean, unfavorable: boolean): string {
  if (insufficient) return "#929292";
  if (unfavorable) return "#FF303B";
  if (score >= 70) return "#22C55E";
  if (score >= 40) return "#F59F0B";
  return "#FF303B";
}
export function computeOperationResult({
  entry,
  exitPrice,
  maxRisk,
  riskDistance,
}: {
  entry: number;
  exitPrice: number;
  maxRisk: number | null;
  riskDistance: number | null;
}): number | null {
  if (maxRisk === null || maxRisk <= 0 || !riskDistance || riskDistance <= 0) return null;
  return Math.abs(exitPrice - entry) * (maxRisk / riskDistance);
}
