import type { SignalDirection, Timeframe } from "@cryptoscope/shared";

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
  | { type: "GET_LAST_SIGNAL" };

export interface PingResponse {
  ok: boolean;
  service: "cryptoscope-background";
  timestamp: number;
}
