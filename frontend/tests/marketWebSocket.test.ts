import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchLastPriceRest } from "../src/services/marketWebSocket";

describe("fetchLastPriceRest", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("resolves with a valid numeric price returned as string", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ symbol: "BTCUSDT", price: "65000.25" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const price = await fetchLastPriceRest("BTCUSDT");

    expect(price).toBe(65000.25);
  });

  it("resolves with a valid numeric price returned as number", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ symbol: "BTCUSDT", price: 65000.25 }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const price = await fetchLastPriceRest("BTCUSDT");

    expect(price).toBe(65000.25);
  });

  it("rejects when price is missing", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ symbol: "BTCUSDT" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchLastPriceRest("BTCUSDT")).rejects.toThrow(
      "Invalid price data from Binance",
    );
  });

  it("rejects when price is zero", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ symbol: "BTCUSDT", price: "0" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchLastPriceRest("BTCUSDT")).rejects.toThrow(
      "Invalid price data from Binance",
    );
  });

  it("rejects when price is not a finite number", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ symbol: "BTCUSDT", price: "abc" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchLastPriceRest("BTCUSDT")).rejects.toThrow(
      "Invalid price data from Binance",
    );
  });

  it("rejects when HTTP response is not ok", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({}),
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchLastPriceRest("BTCUSDT")).rejects.toThrow(
      "Network response was not ok",
    );
  });

  it("rejects when response JSON is not an object", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => "unexpected",
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchLastPriceRest("BTCUSDT")).rejects.toThrow(
      "Invalid price data from Binance",
    );
  });

  it("rejects when fetch throws a network error", async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error("Network failure"));
    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchLastPriceRest("BTCUSDT")).rejects.toThrow(
      "Failed to fetch last price from Binance: Network failure",
    );
  });
});
