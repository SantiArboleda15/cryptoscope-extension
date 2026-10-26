import type {
  SignalDirection,
  TrendDirection,
  VolatilityLevel,
} from "@cryptoscope/shared";

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  const absolute = Math.abs(value);
  const maximumFractionDigits = absolute >= 1000 ? 2 : absolute >= 1 ? 3 : absolute >= 0.01 ? 5 : 7;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(value);
}

export function formatPercent(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return `${value.toFixed(digits)}%`;
}

export function formatSignedPercent(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(digits)}%`;
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatTime(timestamp: number | null | undefined): string {
  if (timestamp === null || timestamp === undefined || !Number.isFinite(timestamp)) {
    return "—";
  }
  return new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatDateTime(timestamp: number | null | undefined): string {
  if (timestamp === null || timestamp === undefined || !Number.isFinite(timestamp)) {
    return "—";
  }
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatRatio(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (!Number.isFinite(value)) {
    return "∞";
  }
  return value.toFixed(2);
}

export function directionLabel(direction: SignalDirection): string {
  if (direction === "LONG") {
    return "LONG";
  }
  if (direction === "SHORT") {
    return "SHORT";
  }
  return "ESPERAR";
}

export function trendLabel(trend: TrendDirection): string {
  if (trend === "BULLISH") {
    return "Alcista";
  }
  if (trend === "BEARISH") {
    return "Bajista";
  }
  return "Lateral";
}

export function volatilityLabel(volatility: VolatilityLevel): string {
  if (volatility === "HIGH") {
    return "Alta";
  }
  if (volatility === "LOW") {
    return "Baja";
  }
  return "Normal";
}

export function toneForDirection(direction: SignalDirection): "positive" | "negative" | "neutral" {
  if (direction === "LONG") {
    return "positive";
  }
  if (direction === "SHORT") {
    return "negative";
  }
  return "neutral";
}

export function toneForNumber(value: number | null | undefined): "positive" | "negative" | "neutral" {
  if (value === null || value === undefined || value === 0 || !Number.isFinite(value)) {
    return "neutral";
  }
  return value > 0 ? "positive" : "negative";
}
