import type { Timeframe } from "./market";
import type { RiskSettings } from "./signals";

/**
 * Contract already shared with the frontend. The backend currently exposes only
 * the health endpoint; market analysis runs locally in the extension.
 */
export interface HealthResponse {
  status: "ok";
  service: string;
  version: string;
  timestamp: string;
  uptimeSeconds: number;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface AnalysisRequest {
  symbol: string;
  timeframe: Timeframe;
  risk: RiskSettings;
}

export interface AnalysisResponse {
  symbol: string;
  timeframe: Timeframe;
  signal: "LONG" | "SHORT" | "WAIT";
  confidence: number;
  generatedAt: number;
}
