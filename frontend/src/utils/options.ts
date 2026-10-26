import { DEFAULT_WATCHLIST, TIMEFRAMES } from "@cryptoscope/shared";

interface Option {
  value: string;
  label: string;
}

export function getSymbolOptions(currentSymbol: string): Option[] {
  const watchlist = DEFAULT_WATCHLIST as readonly string[];
  const symbols = watchlist.includes(currentSymbol)
    ? [...watchlist]
    : [currentSymbol, ...watchlist];
  return symbols.map((symbol) => ({ value: symbol, label: symbol }));
}

export function getTimeframeOptions(): Option[] {
  return TIMEFRAMES.map((timeframe) => ({
    value: timeframe,
    label: timeframe.toUpperCase(),
  }));
}
