import type { MarketSnapshot, RiskSettings, SignalDirection, Timeframe } from "@cryptoscope/shared";

export interface CachedSignal {
  symbol: string;
  timeframe: Timeframe;
  direction: SignalDirection;
  confidence: number;
  price: number;
  generatedAt: number;
  updatedAt: number;
}

export type BackgroundRequest =
  | { type: "PING" }
  | { type: "REFRESH_BADGE" }
  | { type: "GET_LAST_SIGNAL" }
  | { type: "GET_MARKET_SNAPSHOT"; payload: { symbol: string; timeframe: Timeframe } };

export type BackgroundResponse =
  | { type: "PONG" }
  | { type: "MARKET_SNAPSHOT"; payload: MarketSnapshot | null }
  | { type: "ERROR"; message: string };

export interface PingResponse {
  ok: boolean;
  service: string;
  timestamp: number;
}

export interface ExtensionSettings {
  symbol: string;
  timeframe: Timeframe;
  autoRefreshSeconds: number;
  risk: RiskSettings;
  theme?: "dark" | "light";
}
