import {
  DEFAULT_EXTENSION_SETTINGS,
  SETTINGS_STORAGE_KEY,
  isTimeframe,
  type ExtensionSettings,
} from "@cryptoscope/shared";

function hasChromeStorage(): boolean {
  return typeof chrome !== "undefined" && Boolean(chrome.storage?.local);
}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, min), max);
}

export function normalizeSettings(raw: unknown): ExtensionSettings {
  const defaults = DEFAULT_EXTENSION_SETTINGS;
  if (typeof raw !== "object" || raw === null) {
    return structuredClone(defaults);
  }

  const record = raw as Record<string, unknown>;
  const riskRecord =
    typeof record.risk === "object" && record.risk !== null
      ? (record.risk as Record<string, unknown>)
      : {};
  const symbol =
    typeof record.symbol === "string" && /^[A-Z0-9]{5,20}$/.test(record.symbol.toUpperCase())
      ? record.symbol.toUpperCase()
      : defaults.symbol;
  const timeframe =
    typeof record.timeframe === "string" && isTimeframe(record.timeframe)
      ? record.timeframe
      : defaults.timeframe;

  return {
    symbol,
    timeframe,
    autoRefreshSeconds: Math.round(clamp(record.autoRefreshSeconds, defaults.autoRefreshSeconds, 5, 300)),
    risk: {
      accountCapital: clamp(riskRecord.accountCapital, defaults.risk.accountCapital, 10, 10_000_000),
      riskPercent: clamp(riskRecord.riskPercent, defaults.risk.riskPercent, 0.1, 10),
      riskRewardRatio: clamp(riskRecord.riskRewardRatio, defaults.risk.riskRewardRatio, 0.5, 10),
      atrStopMultiplier: clamp(riskRecord.atrStopMultiplier, defaults.risk.atrStopMultiplier, 0.1, 10),
      feePercent: clamp(riskRecord.feePercent, defaults.risk.feePercent, 0, 1),
    },
  };
}

export async function loadSettings(): Promise<ExtensionSettings> {
  try {
    if (hasChromeStorage()) {
      const result = await chrome.storage.local.get(SETTINGS_STORAGE_KEY);
      return normalizeSettings(result[SETTINGS_STORAGE_KEY]);
    }
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return normalizeSettings(raw === null ? null : JSON.parse(raw));
    }
  } catch {
    return structuredClone(DEFAULT_EXTENSION_SETTINGS);
  }
  return structuredClone(DEFAULT_EXTENSION_SETTINGS);
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  const normalized = normalizeSettings(settings);
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: normalized });
    return;
  }
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  }
}
