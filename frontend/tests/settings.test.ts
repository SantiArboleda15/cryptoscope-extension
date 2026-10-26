import { describe, expect, it } from "vitest";
import { DEFAULT_EXTENSION_SETTINGS } from "@cryptoscope/shared";
import { normalizeSettings } from "../src/services/settings";

describe("normalizeSettings", () => {
  it("falls back to defaults for invalid data", () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_EXTENSION_SETTINGS);
    expect(normalizeSettings({ symbol: "bad symbol", timeframe: "3m" })).toEqual(
      DEFAULT_EXTENSION_SETTINGS,
    );
  });

  it("normalizes symbols and clamps risk values", () => {
    const settings = normalizeSettings({
      symbol: "ethusdt",
      timeframe: "1h",
      autoRefreshSeconds: 1,
      risk: {
        accountCapital: 5,
        riskPercent: 50,
        riskRewardRatio: 0,
        atrStopMultiplier: 100,
        feePercent: -1,
      },
    });

    expect(settings.symbol).toBe("ETHUSDT");
    expect(settings.timeframe).toBe("1h");
    expect(settings.autoRefreshSeconds).toBe(5);
    expect(settings.risk.accountCapital).toBe(10);
    expect(settings.risk.riskPercent).toBe(10);
    expect(settings.risk.riskRewardRatio).toBe(0.5);
    expect(settings.risk.atrStopMultiplier).toBe(10);
    expect(settings.risk.feePercent).toBe(0);
  });
});
