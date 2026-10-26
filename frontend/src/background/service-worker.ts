import {
  DEFAULT_EXTENSION_SETTINGS,
  SETTINGS_STORAGE_KEY,
  type ExtensionSettings,
} from "@cryptoscope/shared";
import { computeIndicators, evaluateSignalAt } from "../analysis";
import { fetchMarketSnapshot } from "../services/binance";
import { loadSettings, saveSettings } from "../services/settings";
import type { BackgroundRequest, CachedSignal, PingResponse } from "../types/extension";

const REFRESH_ALARM = "cryptoscope.refresh";
const LAST_SIGNAL_KEY = "cryptoscope.lastSignal";

function alarmPeriodMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}

function configureAlarm(settings: ExtensionSettings): void {
  void chrome.alarms.create(REFRESH_ALARM, {
    delayInMinutes: 1,
    periodInMinutes: alarmPeriodMinutes(settings.autoRefreshSeconds),
  });
}

async function applyBadge(direction: CachedSignal["direction"]): Promise<void> {
  const text = direction === "LONG" ? "L" : direction === "SHORT" ? "S" : "W";
  const color =
    direction === "LONG" ? "#16a34a" : direction === "SHORT" ? "#dc2626" : "#64748b";
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color });
  await chrome.action.setBadgeTextColor({ color: "#ffffff" });
}

async function refreshBadge(): Promise<CachedSignal | null> {
  try {
    const settings = await loadSettings();
    const snapshot = await fetchMarketSnapshot(settings.symbol, settings.timeframe, 500);
    const indicators = computeIndicators(snapshot.candles);
    const signal = evaluateSignalAt(
      snapshot.candles,
      indicators,
      settings.risk,
      settings.timeframe,
    );

    const cached: CachedSignal = {
      symbol: snapshot.symbol,
      timeframe: snapshot.timeframe,
      direction: signal.direction,
      confidence: signal.confidence,
      price: signal.price,
      generatedAt: signal.generatedAt,
      updatedAt: Date.now(),
    };

    await chrome.storage.local.set({ [LAST_SIGNAL_KEY]: cached });
    await applyBadge(signal.direction);
    return cached;
  } catch (error) {
    console.warn("[CryptoScope] No se pudo actualizar el badge.", error);
    await chrome.action.setBadgeText({ text: "!" });
    await chrome.action.setBadgeBackgroundColor({ color: "#b91c1c" });
    return null;
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  void (async () => {
    if (details.reason === "install") {
      const stored = await chrome.storage.local.get(SETTINGS_STORAGE_KEY);
      if (stored[SETTINGS_STORAGE_KEY] === undefined) {
        await saveSettings(DEFAULT_EXTENSION_SETTINGS);
      }
    }
    configureAlarm(await loadSettings());
    await refreshBadge();
  })();
});

chrome.runtime.onStartup.addListener(() => {
  void (async () => {
    configureAlarm(await loadSettings());
    await refreshBadge();
  })();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === REFRESH_ALARM) {
    void refreshBadge();
  }
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || changes[SETTINGS_STORAGE_KEY] === undefined) {
    return;
  }
  void (async () => {
    configureAlarm(await loadSettings());
    await refreshBadge();
  })();
});

chrome.runtime.onMessage.addListener(
  (message: BackgroundRequest, _sender, sendResponse: (response: unknown) => void) => {
    if (message.type === "PING") {
      const response: PingResponse = {
        ok: true,
        service: "cryptoscope-background",
        timestamp: Date.now(),
      };
      sendResponse(response);
      return false;
    }

    if (message.type === "REFRESH_BADGE") {
      void refreshBadge().then((cached) => sendResponse(cached));
      return true;
    }

    if (message.type === "GET_LAST_SIGNAL") {
      void chrome.storage.local
        .get(LAST_SIGNAL_KEY)
        .then((result) => sendResponse(result[LAST_SIGNAL_KEY] ?? null));
      return true;
    }

    return false;
  },
);
