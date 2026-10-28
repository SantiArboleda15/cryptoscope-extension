import { evaluateMarketContext as evaluateSharedMarketContext } from "./context";
import type {
  Candle,
  IndicatorSet,
  MarketContext as SharedMarketContext,
  TrendDirection,
  VolatilityLevel,
} from "@cryptoscope/shared";

/**
 * Evalúa el contexto de mercado actual a partir de los indicadores.
 * Devuelve un MarketContext estructurado con dirección y volatilidad.
 */
export function evaluateMarketContext(
  candles: readonly Candle[],
  indicators: IndicatorSet,
  rawTicker?: { priceChangePercent?: number }
): SharedMarketContext {
  const closes = candles.map((c) => c.close);
  const rsi = indicators.rsi?.[indicators.rsi.length - 1] ?? null;
  const atr = indicators.atr?.[indicators.atr.length - 1] ?? null;
  const emaFast = indicators.emaFast?.[indicators.emaFast.length - 1] ?? null;
  const emaSlow = indicators.emaSlow?.[indicators.emaSlow.length - 1] ?? null;
  const emaTrend = indicators.emaTrend?.[indicators.emaTrend.length - 1] ?? null;
  const priceChange = rawTicker?.priceChangePercent ?? null;

  // Determinar tendencia usando EMAs rápida vs lenta
  let trend: TrendDirection = "RANGE";
  if (emaFast !== null && emaSlow !== null) {
    if (emaFast > emaSlow) {
      trend = "BULLISH";
    } else if (emaFast < emaSlow) {
      trend = "BEARISH";
    }
  }

  // Nivel de volatilidad simple: si atr es alto respecto al rango reciente
  // Normalizamos: usamos un umbral empírico del 2% del precio como volatilidad alta
  let volatility: VolatilityLevel = "NORMAL";
  if (atr !== null) {
    const lastClose = closes[closes.length - 1] ?? 0;
    const atrPercent = (atr / lastClose) * 100;
    if (atrPercent > 2.5) volatility = "HIGH";
    else if (atrPercent < 0.5) volatility = "LOW";
  }

  return {
    trend,
    volatility,
    rsi,
    atrPercent: atr,
    emaFast,
    emaSlow,
    emaTrend,
    priceChangePercent: priceChange,
    summary: "",
  };
}

/**
 * Motor de análisis determinista que procesa indicadores existentes
 * y genera un análisis estructurado del mercado.
 *
 * Formato de salida:
 * - trend: dirección general (BULLISH | BEARISH | RANGE)
 * - summary: resumen ejecutivo en lenguaje natural
 * - observations: array de observaciones específicas por indicador
 * - watchlist: qué símbolos/indicadores vigilar
 * - risks: riesgos identificados
 * - escenario: descripción del escenario técnico
 * - updatedAt: timestamp de generación
 * - snapshot: datos resumidos del estado actual
 */
export interface MarketAnalysis {
  symbol: string;
  timeframe: Timeframe;
  trend: TrendDirection;
  summary: string;
  observations: string[];
  watchlist: string[];
  risks: string[];
  scenario: string;
  updatedAt: number;
  snapshot?: {
    price: number | null;
    change24h: number | null;
    trend: TrendDirection | null;
    rsi: number | null;
    atrPercent: number | null;
  };
}

type Timeframe = "1m" | "5m" | "15m" | "1h" | "4h" | "1d";

const RSI_OVERBOUGHT = 70;
const RSI_OVERSOLD = 30;

/**
 * Genera el análisis completo del mercado.
 */
export function generateMarketAnalysis(
  symbol: string,
  timeframe: Timeframe,
  candles: readonly Candle[],
  indicators: IndicatorSet,
  risk: { accountCapital: number; riskPercent: number; riskRewardRatio: number; atrStopMultiplier: number; feePercent: number } | null
): MarketAnalysis {
  const now = Date.now();

  // Extraer datos seguros de los indicadores
  const rsiValue = indicators.rsi?.[indicators.rsi.length - 1] ?? null;
  const atrValue = indicators.atr?.[indicators.atr.length - 1] ?? null;
  const emaFast = indicators.emaFast?.[indicators.emaFast.length - 1] ?? null;
  const emaSlow = indicators.emaSlow?.[indicators.emaSlow.length - 1] ?? null;
  const emaTrend = indicators.emaTrend?.[indicators.emaTrend.length - 1] ?? null;
  const price = candles[candles.length - 1]?.close ?? null;

  // --- 1. Determinar tendencia (fuente única: contexto de mercado) ---
  const marketContext = evaluateSharedMarketContext(candles, indicators);
  const trend: TrendDirection = marketContext.trend;

  // --- 2. Resumen ejecutivo ---
  const trendText =
    trend === "BULLISH" ? "alcista"
    : trend === "BEARISH" ? "bajista"
    : "lateral/indefinida";

  let summary = `El precio muestra una tendencia ${trendText}. `;
  if (rsiValue !== null) {
    summary += `El RSI actual es ${rsiValue.toFixed(1)}. `;
    if (rsiValue > RSI_OVERBOUGHT) summary += "Se observan condiciones de sobrecompra. ";
    else if (rsiValue < RSI_OVERSOLD) summary += "Se observan condiciones de sobreventa. ";
    else summary += "El RSI se encuentra en zona neutral. ";
  }
  if (atrValue !== null) {
    summary += `La volatilidad (ATR) es de ${atrValue.toFixed(2)}. `;
  }
  summary += `El precio actual es ${price !== null ? `$${price.toLocaleString()}` : "no disponible"}. `;

  // --- 3. Observaciones por indicador ---
  const observations: string[] = [];

  // EMA
  if (emaFast !== null && emaSlow !== null) {
    if (emaFast > emaSlow) {
      observations.push("La EMA rápida está por encima de la EMA lenta, favoreciendo a los compradores a corto plazo.");
    } else if (emaFast < emaSlow) {
      observations.push("La EMA rápida está por debajo de la EMA lenta, indicando debilidad en el impulso de corto plazo.");
    } else {
      observations.push("Las EMAs están solapadas, sugiriendo mercado sin dirección clara a corto plazo.");
    }
  }

  // RSI
  if (rsiValue !== null) {
    if (rsiValue > RSI_OVERBOUGHT) {
      observations.push("El RSI se encuentra en zona de sobrecompra, lo que sugiere que el impulso podría debilitarse pronto.");
    } else if (rsiValue < RSI_OVERSOLD) {
      observations.push("El RSI se encuentra en zona de sobreventa, lo que podría indicar una posible recuperación, aunque no garantiza una subida inmediata.");
    } else {
      observations.push("El RSI se encuentra en zona neutral, sin señales de sobrecompra ni sobreventa en el corto plazo.");
    }
  }

  // MACD / EMA alineación
  if (emaFast !== null && emaSlow !== null) {
    if (emaFast > emaSlow) {
      observations.push("La EMA rápida por encima de la lenta confirma la tendencia alcista actual.");
    } else {
      observations.push("La EMA rápida por debajo de la lenta confirma la tendencia bajista actual.");
    }
  }

  // Volatilidad ATR
  if (atrValue !== null) {
    if (atrValue > 2.5) {
      observations.push("Volatilidad elevada según el ATR; el movimiento actual podría ser más pronunciado y requiere una gestión de riesgo estricta.");
    } else if (atrValue < 0.5) {
      observations.push("Volatilidad baja según el ATR; los movimientos recientes han sido contenidos.");
    }
  }

  // --- 4. Qué observar (watchlist) ---
  const watchlist: string[] = [];

  if (emaFast !== null && emaSlow !== null) {
    watchlist.push("Confirmación del movimiento por parte de las EMAs rápido/lento");
    if (trend === "BULLISH") watchlist.push("Posible cruce de EMA rápido/lento a la baja");
    else if (trend === "BEARISH") watchlist.push("Posible cruce de EMA rápido/lento al alza");
  }

  if (rsiValue !== null) {
    watchlist.push("Comportamiento del RSI en zonas extremas");
    if (rsiValue > RSI_OVERBOUGHT || rsiValue < RSI_OVERSOLD) {
      watchlist.push("Reacción del precio tras salir de zona extrema");
    }
  }

  if (atrValue !== null) {
    watchlist.push("Cambios en la volatilidad según el ATR");
    watchlist.push("Resistencia o soporte relevante en el gráfico");
  }

  // --- 5. Riesgos identificados ---
  const risks: string[] = [];

  // Señales contradictorias
  if (emaFast !== null && emaSlow !== null && rsiValue !== null) {
    if ((emaFast > emaSlow && rsiValue > RSI_OVERBOUGHT) ||
        (emaFast < emaSlow && rsiValue < RSI_OVERSOLD)) {
      risks.push("Señales contradictorias: la tendencia de las EMAs y el RSI no están alineadas");
    }
  }

  // Volatilidad alta
  if (atrValue !== null && price !== null) {
    const atrPercentOfPrice = (atrValue / price) * 100;
    if (atrPercentOfPrice > 2.5) {
      risks.push("Volatilidad elevada detectada; los niveles de stop loss y take profit deben ajustarse con cautela");
    }
  }

  // Estructura perdida
  if (emaTrend !== null && price !== null) {
    if (trend === "BULLISH" && price < emaTrend) {
      risks.push("El precio ha cruzado por debajo de la EMA de tendencia, lo que podría indicar cambio de estructura");
    } else if (trend === "BEARISH" && price > emaTrend) {
      risks.push("El precio ha cruzado por encima de la EMA de tendencia, lo que podría indicar cambio de estructura");
    }
  }

  // Datos insuficientes
  if (candles.length < 30) {
    risks.push("Datos insuficientes para un análisis confiable (mínimo 30 velas recomendado)");
  }

  if (risks.length === 0) {
    risks.push("No se han detectado alertas específicas dentro de los indicadores disponibles");
  }

  // --- 6. Escenario técnico ---
  let scenario = "";

  let conditionSupport = "";
  let conditionWeaken = "";

  if (trend === "BULLISH" && emaFast !== null && emaSlow !== null && rsiValue !== null) {
    conditionSupport = "el precio mantiene su estructura y los indicadores confirman el impulso";
    conditionWeaken = "se debilitan las medias móviles o el RSI sale de zona favorable";
  } else if (trend === "BEARISH" && emaFast !== null && emaSlow !== null && rsiValue !== null) {
    conditionSupport = "el precio mantiene su estructura bajista y los indicadores confirman el debilitamiento";
    conditionWeaken = "si las medias móviles giran al alza o el RSI sale de zona de sobreventa";
  } else {
    conditionSupport = "los indicadores se alinean para confirmar el escenario";
    conditionWeaken = "los indicadores muestran fuerzas contradictorias";
  }

  scenario = `Escenario ${trendText} condicionado: ${conditionSupport}. Si ${conditionWeaken}, el escenario deberá revisarse. Los indicadores que deben vigilarse son: ${watchlist.slice(0, 3).join(", ")}.`;

  // --- 7. Snapshot de datos ---
  const lastCandle = candles[candles.length - 1];
  const priceValue = lastCandle?.close ?? price ?? null;

  return {
    symbol,
    timeframe,
    trend,
    summary: summary.trim(),
    observations,
    watchlist,
    risks,
    scenario,
    updatedAt: now,
    snapshot: {
      price: priceValue,
      change24h: null,
      trend,
      rsi: rsiValue,
      atrPercent: atrValue,
    },
  };
}

/** Helper: formatea un número grande con separadores de miles */
function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined || !Number.isFinite(num)) return "—";
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export { formatNumber };