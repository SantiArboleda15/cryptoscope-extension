import type { Timeframe } from "./market";
import type { RiskSettings } from "./signals";

export interface ExtensionSettings {
  symbol: string;
  timeframe: Timeframe;
  autoRefreshSeconds: number;
  risk: RiskSettings;
}

export const DEFAULT_EXTENSION_SETTINGS: ExtensionSettings = {
  symbol: "BTCUSDT",
  timeframe: "15m",
  autoRefreshSeconds: 20,
  risk: {
    accountCapital: 1000,
    riskPercent: 1,
    riskRewardRatio: 2,
    atrStopMultiplier: 1.5,
    feePercent: 0.05,
  },
};

export const SETTINGS_STORAGE_KEY = "cryptoscope.settings";
