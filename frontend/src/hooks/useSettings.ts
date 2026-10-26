import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_EXTENSION_SETTINGS,
  SETTINGS_STORAGE_KEY,
  type ExtensionSettings,
} from "@cryptoscope/shared";
import { loadSettings, normalizeSettings, saveSettings } from "../services/settings";

interface UseSettingsResult {
  settings: ExtensionSettings;
  loaded: boolean;
  updateSettings: (patch: Partial<ExtensionSettings>) => Promise<void>;
}

export function useSettings(): UseSettingsResult {
  const [settings, setSettings] = useState<ExtensionSettings>(
    structuredClone(DEFAULT_EXTENSION_SETTINGS),
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void loadSettings().then((stored) => {
      if (active) {
        setSettings(stored);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof chrome === "undefined" || !chrome.storage?.onChanged) {
      return;
    }
    const listener = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== "local") {
        return;
      }
      const change = changes[SETTINGS_STORAGE_KEY];
      if (change?.newValue !== undefined) {
        setSettings(normalizeSettings(change.newValue));
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<ExtensionSettings>) => {
      const next = normalizeSettings({
        ...settings,
        ...patch,
        risk: { ...settings.risk, ...(patch.risk ?? {}) },
      });
      setSettings(next);
      await saveSettings(next);
    },
    [settings],
  );

  return { settings, loaded, updateSettings };
}
