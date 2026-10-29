import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TradeSignal, TrendDirection } from "@cryptoscope/shared";
import {
  validateOperation,
  computeOperationMetrics,
  detectTpSl,
  computeOperationResult,
  qualityColor,
  type Direction,
} from "../utils/operation";
import { formatPrice, formatTime } from "../utils/format";

type OpStatus = "configuring" | "reviewing" | "active" | "tp" | "sl" | "closed" | "ambiguous";
type ReviewStatus = "favorable" | "precaucion" | "desfavorable" | "insuficiente";

interface Operation {
  id: string;
  symbol: string;
  timeframe: string;
  direction: Direction;
  entry: number;
  tp: number;
  sl: number;
  maxRisk: number | null;
  startedAt: number;
  endedAt: number | null;
  status: OpStatus;
  exitPrice: number | null;
  reason: string | null;
  resultUsdt: number | null;
}

interface Props {
  signal: TradeSignal | null;
  price: number | null;
  trend: TrendDirection | null;
  symbol: string;
  timeframe: string;
  connectionState: string;
  isLive: boolean;
}

const STATUS_LABELS: Record<OpStatus, string> = {
  configuring: "Configurando",
  reviewing: "En revisión",
  active: "En curso",
  tp: "Take Profit alcanzado",
  sl: "Stop Loss alcanzado",
  closed: "Cerrada manualmente",
  ambiguous: "Resultado ambiguo",
};

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/* ---------- Iconos SVG inline ---------- */
const IconTarget = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);
const IconSettings = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </svg>
);
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const IconWarn = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
const IconInfo = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);
const IconArrowUp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </svg>
);
const IconArrowDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <polyline points="19 12 12 19 5 12" />
  </svg>
);
const IconArrowRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);
const IconActivity = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);
const IconClock = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
const IconShield = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
  </svg>
);

/* ---------- Anillo de calidad SVG ---------- */
function QualityRing({ value, status }: { value: number; status: ReviewStatus }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(Math.max(value, 0), 100) / 100) * c;
  const color = qualityColor(value, status === "insuficiente", status === "desfavorable");
  return (
    <div className="op-ring" role="img" aria-label={`${value}%`}>
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(41,41,41,0.6)" strokeWidth="7" />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
          style={{ transition: "stroke-dashoffset 400ms ease" }}
        />
        <text x="48" y="54" textAnchor="middle" fill="#F5F5F5" fontSize="22" fontWeight="700">
          {value}%
        </text>
      </svg>
    </div>
  );
}

export function OperationModule({ signal, price, trend, symbol, timeframe, connectionState, isLive }: Props) {
  const [direction, setDirection] = useState<Direction>("LONG");
  const [entry, setEntry] = useState("");
  const [tp, setTp] = useState("");
  const [sl, setSl] = useState("");
  const [maxRisk, setMaxRisk] = useState("");
  const [active, setActive] = useState<Operation | null>(null);
  const [history, setHistory] = useState<Operation[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [closeConfirmed, setCloseConfirmed] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const endedRef = useRef(false);

  const entryN = Number(entry);
  const tpN = Number(tp);
  const slN = Number(sl);
  const maxRiskN = maxRisk === "" ? null : Number(maxRisk);

  const validation = useMemo(
    () => validateOperation({ direction, entry, tp, sl, maxRisk }),
    [direction, entry, tp, sl, maxRisk],
  );
  const { errors, valid } = validation;

  const metrics = useMemo(
    () => computeOperationMetrics({ entry: entryN, tp: tpN, sl: slN, maxRisk: maxRiskN }),
    [entryN, tpN, slN, maxRiskN],
  );
  const { riskDistance, rewardDistance, rr, riskPct, rewardPct, qty, gainEst, lossEst } = metrics;

  /* ---------- Revisión previa (educativa) ---------- */
  const review = useMemo(() => {
    const checks: { label: string; status: "ok" | "warn" | "fail" }[] = [];
    const recommendations: string[] = [];
    let status: ReviewStatus = "favorable";
    let score = 0;
    const maxScore = 5;

    const hasData = signal !== null && trend !== null;
    if (!hasData) {
      return {
        status: "insuficiente" as ReviewStatus,
        checks: [{ label: "Datos de mercado disponibles", status: "fail" as const }],
        recommendations: ["Información insuficiente para evaluar esta condición. Espera los datos de mercado."],
        score: 0,
      };
    }

    const isLong = direction === "LONG";
    const trendBullish = trend === "BULLISH";
    const trendBearish = trend === "BEARISH";

    // 1. Coherencia dirección vs tendencia
    let trendOk = false;
    if ((isLong && trendBullish) || (!isLong && trendBearish)) {
      trendOk = true;
      recommendations.push("La dirección de la operación coincide con la tendencia detectada.");
    } else if (trend === "RANGE" || (!trendBullish && !trendBearish)) {
      recommendations.push("La tendencia no está definida claramente; considera esperar una dirección más nítida.");
    } else {
      recommendations.push("Advertencia: la dirección seleccionada contradice la tendencia del mercado.");
    }
    checks.push({ label: "La dirección coincide con la tendencia", status: trendOk ? "ok" : "warn" });
    if (trendOk) score += 1;

    // 2. Relación riesgo/beneficio
    let rrOk = false;
    if (rr === null) {
      recommendations.push("No se pudo calcular la relación riesgo/beneficio.");
      status = "insuficiente";
    } else if (rr < 1) {
      recommendations.push("La relación riesgo/beneficio es inferior a 1:1 (desfavorable).");
    } else if (rr >= 2) {
      rrOk = true;
      recommendations.push("La relación riesgo/beneficio es adecuada (≥ 1:2).");
    } else {
      recommendations.push("La relación riesgo/beneficio es aceptable, pero por debajo de 1:2.");
    }
    checks.push({ label: "La relación riesgo/beneficio es aceptable", status: rrOk ? "ok" : rr !== null && rr >= 1 ? "warn" : "fail" });
    if (rrOk) score += 1;
    else if (rr !== null && rr >= 1) score += 0.5;

    // 3. Distancia del SL vs volatilidad (ATR)
    const atrPercent = signal.context.atrPercent;
    let slOk = true;
    if (atrPercent !== null && riskDistance && entryN > 0) {
      const slPct = (riskDistance / entryN) * 100;
      if (slPct < atrPercent) {
        recommendations.push("La distancia al Stop Loss es reducida respecto a la volatilidad actual (ATR).");
        slOk = false;
      }
    } else if (atrPercent === null) {
      recommendations.push("No hay datos de volatilidad (ATR) para evaluar la distancia del Stop Loss.");
      slOk = false;
    }
    checks.push({ label: "La distancia del Stop Loss es razonable", status: slOk ? "ok" : "warn" });
    if (slOk) score += 1;

    // 4. Volatilidad en rango adecuado
    let volOk = true;
    const vol = signal.context.volatility;
    if (vol === "HIGH") {
      recommendations.push("La volatilidad actual aumenta la incertidumbre del movimiento.");
      volOk = false;
    }
    checks.push({ label: "La volatilidad se encuentra en un rango adecuado", status: volOk ? "ok" : "warn" });
    if (volOk) score += 1;

    // 5. Riesgo dentro del límite configurado
    let riskOk = true;
    if (maxRiskN !== null && maxRiskN > 0) {
      riskOk = true;
    }
    checks.push({ label: "El riesgo está dentro del límite configurado", status: riskOk ? "ok" : "warn" });
    if (riskOk) score += 1;

    // RSI extremo
    const rsi = signal.context.rsi;
    if (rsi !== null) {
      if (isLong && rsi >= 70) recommendations.push("RSI en zona de sobrecompra; ten cuidado con entradas LONG.");
      if (!isLong && rsi <= 30) recommendations.push("RSI en zona de sobreventa; ten cuidado con entradas SHORT.");
    }

    if (recommendations.length === 0) {
      recommendations.push("Revisa los niveles y el contexto antes de comenzar el seguimiento.");
    }

    const pct = Math.round((score / maxScore) * 100);
    const reviewStatus: ReviewStatus =
      !hasData || rr === null ? "insuficiente"
      : pct >= 70 ? "favorable"
      : pct >= 50 ? "precaucion"
      : "desfavorable";

    return { status: reviewStatus, checks, recommendations, score: pct };
  }, [direction, entryN, tpN, slN, riskDistance, rr, signal, trend, maxRiskN]);

  const canStart = valid && !active;
  const reviewLabel =
    review.status === "favorable" ? "Favorable"
    : review.status === "precaucion" ? "Neutral"
    : review.status === "desfavorable" ? "Desfavorable"
    : "Datos insuficientes";

  /* ---------- Máquina de estados: TP / SL ---------- */
  useEffect(() => {
    if (active === null || active.status !== "active" || price === null || endedRef.current) return;
    if (!isLive || connectionState !== "connected") return;

    const detection = detectTpSl({
      direction: active.direction,
      entry: active.entry,
      tp: active.tp,
      sl: active.sl,
      price,
    });
    if (!detection.tpHit && !detection.slHit) return;

    endedRef.current = true;
    const isBoth = detection.tpHit && detection.slHit;
    const status: OpStatus = isBoth ? "ambiguous" : detection.tpHit ? "tp" : "sl";
    const exitPrice = price;
    const activeRiskDistance = Math.abs(active.entry - active.sl);
    const resultUsdt = computeOperationResult({
      entry: active.entry,
      exitPrice,
      maxRisk: active.maxRisk,
      riskDistance: activeRiskDistance > 0 ? activeRiskDistance : null,
    });
    const reason = isBoth ? "ambiguo" : detection.tpHit ? "tp" : "sl";

    const updated: Operation = { ...active, status, endedAt: Date.now(), exitPrice, reason, resultUsdt };
    setActive(updated);
    setHistory((h) => [updated, ...h]);
  }, [price, active, isLive, connectionState]);

  /* ---------- Acciones ---------- */
  const startOperation = useCallback(() => {
    if (!canStart) return;
    endedRef.current = false;
    const op: Operation = {
      id: newId(),
      symbol,
      timeframe,
      direction,
      entry: entryN,
      tp: tpN,
      sl: slN,
      maxRisk: maxRiskN,
      startedAt: Date.now(),
      endedAt: null,
      status: "active",
      exitPrice: null,
      reason: null,
      resultUsdt: null,
    };
    setActive(op);
    setConfirmOpen(false);
  }, [canStart, direction, entryN, tpN, slN, maxRiskN, symbol, timeframe]);

  const closeManual = useCallback(() => {
    if (active === null || active.status !== "active") return;
    setCloseConfirmed(true);
  }, [active]);

  const confirmClose = useCallback(() => {
    if (active === null || active.status !== "active" || price === null) return;
    endedRef.current = true;
    const closeRiskDistance = Math.abs(active.entry - active.sl);
    const resultUsdt = computeOperationResult({
      entry: active.entry,
      exitPrice: price,
      maxRisk: active.maxRisk,
      riskDistance: closeRiskDistance > 0 ? closeRiskDistance : null,
    });
    const updated: Operation = {
      ...active,
      status: "closed",
      endedAt: Date.now(),
      exitPrice: price,
      reason: "manual",
      resultUsdt,
    };
    setActive(updated);
    setHistory((h) => [updated, ...h]);
    setCloseConfirmed(false);
  }, [active, price]);

  const cancelClose = useCallback(() => setCloseConfirmed(false), []);

  const reset = useCallback(() => { setActive(null); endedRef.current = false; }, []);

  /* ---------- Presentación ---------- */
  const elapsed = active && active.status === "active"
    ? Math.floor((Date.now() - active.startedAt) / 1000)
    : active
      ? Math.floor(((active.endedAt ?? active.startedAt) - active.startedAt) / 1000)
      : 0;

  const tone = direction === "LONG" ? "positive" : "negative";

  const distanceToTp = price !== null && tpN > 0 ? Math.abs(tpN - price) : null;
  const distanceToSl = price !== null && slN > 0 ? Math.abs(slN - price) : null;

  const progress = useMemo(() => {
    if (!active || price === null) return null;
    const total = Math.abs(active.tp - active.sl);
    if (total <= 0) return null;
    const traveled = active.direction === "LONG"
      ? Math.abs(price - active.entry)
      : Math.abs(active.entry - price);
    return Math.min(Math.max((traveled / total) * 100, 0), 100);
  }, [active, price]);

  /* Posición del precio actual en la barra SL/TP (0..100) */
  const pricePosition = useMemo(() => {
    if (!active || price === null) return null;
    const min = Math.min(active.tp, active.sl);
    const max = Math.max(active.tp, active.sl);
    const range = max - min;
    if (range <= 0) return null;
    const pos = ((price - min) / range) * 100;
    return Math.min(Math.max(pos, 0), 100);
  }, [active, price]);

  const slPosition = useMemo(() => {
    if (!active) return null;
    const min = Math.min(active.tp, active.sl);
    const max = Math.max(active.tp, active.sl);
    const range = max - min;
    if (range <= 0) return null;
    return ((active.sl - min) / range) * 100;
  }, [active]);

  const tpPosition = useMemo(() => {
    if (!active) return null;
    const min = Math.min(active.tp, active.sl);
    const max = Math.max(active.tp, active.sl);
    const range = max - min;
    if (range <= 0) return null;
    return ((active.tp - min) / range) * 100;
  }, [active]);

  const entryPosition = useMemo(() => {
    if (!active) return null;
    const min = Math.min(active.tp, active.sl);
    const max = Math.max(active.tp, active.sl);
    const range = max - min;
    if (range <= 0) return null;
    return ((active.entry - min) / range) * 100;
  }, [active]);

  const currentStep = active !== null ? 3 : review.status !== "insuficiente" ? 2 : 1;

  return (
    <section className="panel operation-module">
      <div className="panel__header">
        <div className="op-header-left">
          <span className="op-header-icon"><IconTarget /></span>
          <div>
            <span className="eyebrow">Gestión de operaciones</span>
            <h2 className="op-module-title">GESTIÓN DE OPERACIÓN</h2>
            <p className="op-subtitle">
              Configura tu operación, gestiona el riesgo y sigue el resultado en tiempo real
            </p>
          </div>
        </div>
        <span className={`op-connection ${isLive && connectionState === "connected" ? "op-connection--live" : "op-connection--offline"}`}>
          {isLive && connectionState === "connected" ? "Conectado en tiempo real" : "Sin datos en tiempo real"}
        </span>
      </div>

      <div className="op-steps" aria-hidden="true">
        {[
          { step: 1, label: "Configurar" },
          { step: 2, label: "Revisar" },
          { step: 3, label: "Seguir" },
        ].map((item) => (
          <span
            key={item.step}
            className={`op-step ${currentStep === item.step ? "op-step--active" : ""} ${currentStep > item.step ? "op-step--done" : ""}`}
          >
            <span className="op-step__number">{item.step}</span>
            {item.label}
          </span>
        ))}
      </div>

      <div className="op-columns">
        {/* Columna 1: Configurar */}
        <div className="op-col op-col--config">
          <div className="op-col__head">
            <span className="op-col__badge">1</span>
            <span className="op-col__icon"><IconSettings /></span>
            <h3 className="op-col__title">Configurar operación</h3>
          </div>
          <p className="op-col__desc">Define la dirección, entrada, Take Profit y Stop Loss.</p>

          <div className="op-field-group">
            <label className="op-field__label">Dirección</label>
            <div className="op-direction">
              <button
                type="button"
                className={`op-dir-btn op-dir-btn--long ${direction === "LONG" ? "op-dir-btn--active" : ""}`}
                onClick={() => setDirection("LONG")}
              >
                <IconArrowUp /> LONG
              </button>
              <button
                type="button"
                className={`op-dir-btn op-dir-btn--short ${direction === "SHORT" ? "op-dir-btn--active" : ""}`}
                onClick={() => setDirection("SHORT")}
              >
                <IconArrowDown /> SHORT
              </button>
            </div>
          </div>

          <div className="op-field-group">
            <label className="op-field__label">Precio de entrada (USDT)</label>
            <input
              className={`op-input ${errors.entry ? "op-input--error" : ""}`}
              type="number"
              step="any"
              value={entry}
               onChange={(e) => setEntry(e.target.value)}
               onBlur={() => setTouched((t) => ({ ...t, entry: true }))}
               placeholder="0.00"
             />
             {touched.entry && errors.entry && <span className="op-error">{errors.entry}</span>}
          </div>

          <div className="op-field-group">
            <label className="op-field__label">Take Profit (USDT)</label>
            <input
              className={`op-input ${errors.tp ? "op-input--error" : ""}`}
              type="number"
              step="any"
              value={tp}
               onChange={(e) => setTp(e.target.value)}
               onBlur={() => setTouched((t) => ({ ...t, tp: true }))}
               placeholder="0.00"
             />
             {touched.tp && errors.tp && <span className="op-error">{errors.tp}</span>}
          </div>

          <div className="op-field-group">
            <label className="op-field__label">Stop Loss (USDT)</label>
            <input
              className={`op-input ${errors.sl ? "op-input--error" : ""}`}
              type="number"
              step="any"
              value={sl}
               onChange={(e) => setSl(e.target.value)}
               onBlur={() => setTouched((t) => ({ ...t, sl: true }))}
               placeholder="0.00"
             />
             {touched.sl && errors.sl && <span className="op-error">{errors.sl}</span>}
          </div>

          <div className="op-field-group">
            <label className="op-field__label">Riesgo monetario máximo (opcional, USDT)</label>
            <input
              className={`op-input ${errors.maxRisk ? "op-input--error" : ""}`}
              type="number"
              step="any"
              value={maxRisk}
               onChange={(e) => setMaxRisk(e.target.value)}
               onBlur={() => setTouched((t) => ({ ...t, maxRisk: true }))}
               placeholder="0.00"
             />
             {touched.maxRisk && errors.maxRisk && <span className="op-error">{errors.maxRisk}</span>}
          </div>

          <div className="op-metrics">
            <div className="op-metric">
              <span className="op-metric__label">Riesgo / beneficio</span>
              <strong className="op-metric__value">{rr === null ? "—" : rr.toFixed(2)}</strong>
            </div>
            <div className="op-metric">
              <span className="op-metric__label">Ganancia potencial est.</span>
              <strong className="op-metric__value tone-positive">
                {gainEst === null ? "—" : `${gainEst.toFixed(2)} USDT`}
              </strong>
            </div>
            <div className="op-metric">
              <span className="op-metric__label">Pérdida potencial est.</span>
              <strong className="op-metric__value tone-negative">
                {lossEst === null ? "—" : `${lossEst.toFixed(2)} USDT`}
              </strong>
            </div>
            {rewardPct !== null && (
              <div className="op-metric">
                <span className="op-metric__label">Distancia al TP</span>
                <strong className="op-metric__value tone-positive">{rewardPct.toFixed(2)}%</strong>
              </div>
            )}
            {riskPct !== null && (
              <div className="op-metric">
                <span className="op-metric__label">Distancia al SL</span>
                <strong className="op-metric__value tone-negative">{riskPct.toFixed(2)}%</strong>
              </div>
            )}
            {qty !== null && (
              <div className="op-metric">
                <span className="op-metric__label">Tamaño teórico (est.)</span>
                <strong className="op-metric__value">{qty.toFixed(4)} unidades</strong>
              </div>
            )}
            <p className="op-assumption">
              Supuesto: tamaño teórico = riesgo máximo ÷ distancia al Stop Loss. No incluye comisiones,
              slippage ni apalancamiento. Resultado estimado, no garantizado.
            </p>
          </div>

          <button
            className="button button--primary op-start-btn"
            onClick={() => setConfirmOpen(true)}
            disabled={!canStart}
          >
            <IconArrowRight /> Continuar a revisión
          </button>
        </div>

        {/* Columna 2: Revisión previa */}
        <div className="op-col op-col--review">
          <div className="op-col__head">
            <span className="op-col__badge">2</span>
            <span className="op-col__icon"><IconShield /></span>
            <h3 className="op-col__title">Revisión previa</h3>
          </div>
          <p className="op-col__desc">Evalúa la coherencia con los indicadores antes de iniciar.</p>

          <div className="op-review-summary">
            <div className="op-row">
              <span className="op-row__label">Dirección</span>
              <strong className={`op-row__value tone-${tone}`}>{direction}</strong>
            </div>
            <div className="op-row">
              <span className="op-row__label">Entrada</span>
              <strong className="op-row__value">{entryN > 0 ? formatPrice(entryN) : "—"}</strong>
            </div>
            <div className="op-row">
              <span className="op-row__label">Take Profit</span>
              <strong className="op-row__value tone-positive">{tpN > 0 ? formatPrice(tpN) : "—"}</strong>
            </div>
            <div className="op-row">
              <span className="op-row__label">Stop Loss</span>
              <strong className="op-row__value tone-negative">{slN > 0 ? formatPrice(slN) : "—"}</strong>
            </div>
            <div className="op-row">
              <span className="op-row__label">Riesgo / beneficio</span>
              <strong className="op-row__value">{rr === null ? "—" : rr.toFixed(2)}</strong>
            </div>
            {maxRiskN !== null && maxRiskN > 0 && (
              <div className="op-row">
                <span className="op-row__label">Riesgo máximo</span>
                <strong className="op-row__value">{maxRiskN.toFixed(2)} USDT</strong>
              </div>
            )}
          </div>

          <div className="op-quality">
            <QualityRing value={review.score} status={review.status} />
            <div className="op-quality__info">
              <span className="op-status__label">Evaluación técnica</span>
              <span className={`op-status__pill op-status--${review.status}`}>
                {reviewLabel}
              </span>
            </div>
          </div>

          <ul className="op-checks">
            {review.checks.map((c, i) => (
              <li key={i} className={`op-check op-check--${c.status}`}>
                <span className="op-check__icon">
                  {c.status === "ok" ? <IconCheck /> : c.status === "warn" ? <IconWarn /> : <IconInfo />}
                </span>
                <span className="op-check__label">{c.label}</span>
              </li>
            ))}
          </ul>

          <div className="op-recommendations">
            <span className="op-rec__title">Recomendaciones</span>
            <ul className="op-rec-list">
              {review.recommendations.map((rec, i) => (
                <li key={i} className="op-rec-item">
                  <span className="op-rec__dot" aria-hidden="true" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <p className="op-review__note">
            Esta evaluación es orientativa y no garantiza el resultado de la operación.
          </p>

          <button
            className="button button--primary op-confirm-btn"
            onClick={startOperation}
            disabled={!canStart || review.status === "insuficiente" || (rr !== null && rr < 1)}
          >
            <IconCheck /> Confirmar e iniciar seguimiento
          </button>
        </div>

        {/* Columna 3: Operación en curso */}
        <div className="op-col op-col--curso">
          <div className="op-col__head">
            <span className="op-col__badge">3</span>
            <span className="op-col__icon"><IconActivity /></span>
            <h3 className="op-col__title">Operación en curso</h3>
          </div>
          <p className="op-col__desc">Seguimiento del precio en tiempo real.</p>

          {active === null ? (
            <div className="op-empty">
              <span className="op-empty__icon" aria-hidden="true">
                <IconTarget />
              </span>
              <h4 className="op-empty__title">Sin operación activa</h4>
              <p className="op-empty__hint">
                Configura una operación, confirma la revisión y comienza el seguimiento desde las
                columnas anteriores.
              </p>
            </div>
          ) : (
            <>
              <div className="op-active-header">
                <span className={`op-dir-pill tone-${active.direction === "LONG" ? "positive" : "negative"}`}>
                  {active.direction === "LONG" ? <IconArrowUp /> : <IconArrowDown />}
                  {active.direction}
                </span>
                <span className={`op-status-pill op-status--${active.status === "active" ? "live" : active.status === "tp" ? "tp" : active.status === "sl" ? "sl" : "neutral"}`}>
                  {STATUS_LABELS[active.status]}
                </span>
                <span className="op-elapsed">
                  <IconClock /> {elapsed}s
                </span>
              </div>

              {(active.status === "tp" || active.status === "sl" || active.status === "ambiguous") && (
                <div className={`op-result op-result--${active.status === "tp" ? "tp" : active.status === "sl" ? "sl" : "warn"}`}>
                  <strong>
                    {active.status === "tp" ? "¡Objetivo alcanzado (Take Profit)!"
                      : active.status === "sl" ? "Se alcanzó el Stop Loss"
                      : "Resultado ambiguo"}
                  </strong>
                  {active.status === "tp" && (
                    <p>
                      ¡Objetivo alcanzado! El precio llegó al Take Profit configurado. Revisa el
                      resultado de la operación y registra qué decisiones siguieron tu plan.
                    </p>
                  )}
                  {active.status === "sl" && (
                    <p>
                      El Stop Loss configurado se ha alcanzado. Revisa si la entrada estaba respaldada
                      por tu análisis, si el riesgo era adecuado y si respetaste tu plan. Evita
                      aumentar el riesgo para intentar recuperar una pérdida.
                    </p>
                  )}
                  {active.status === "ambiguous" && (
                    <p>
                      Una misma vela alcanzó ambos niveles y no se conoce el orden intravela. Se
                      requieren datos de mayor resolución para precisar el resultado.
                    </p>
                  )}
                  <div className="op-result__detail">
                    <span>Resultado estimado:</span>
                    <strong>
                      {active.resultUsdt !== null ? `${active.resultUsdt.toFixed(2)} USDT` : "—"}
                    </strong>
                  </div>
                  <div className="op-result__detail">
                    <span>Entrada → Nivel alcanzado:</span>
                    <strong>
                      {formatPrice(active.entry)} → {active.exitPrice !== null ? formatPrice(active.exitPrice) : "—"}
                    </strong>
                  </div>
                  <div className="op-result__detail">
                    <span>Tiempo transcurrido:</span>
                    <strong>{elapsed}s</strong>
                  </div>
                  <button className="button button--ghost op-reset-btn" onClick={reset}>
                    Nueva operación
                  </button>
                </div>
              )}

              {active.status === "active" && (
                <>
                  <div className="op-track-cards">
                    <div className="op-track-card">
                      <span className="op-track-card__label">Entrada</span>
                      <strong className="op-track-card__value">{formatPrice(active.entry)}</strong>
                    </div>
                     <div className="op-track-card">
                       <span className="op-track-card__label">Actual</span>
                       <strong className="op-track-card__value tone-info">
                         {price !== null ? formatPrice(price) : "—"}
                       </strong>
                     </div>
                     <div className="op-track-card">
                       <span className="op-track-card__label">Variación</span>
                       <strong className={`op-track-card__value ${price !== null && active.entry > 0 && ((price - active.entry) / active.entry) * 100 >= 0 ? "tone-positive" : "tone-negative"}`}>
                         {price !== null && active.entry > 0 ? `${(((price - active.entry) / active.entry) * 100).toFixed(2)}%` : "—"}
                       </strong>
                     </div>
                    <div className="op-track-card op-track-card--tp">
                      <span className="op-track-card__label">Take Profit</span>
                      <strong className="op-track-card__value tone-positive">{formatPrice(active.tp)}</strong>
                    </div>
                    <div className="op-track-card op-track-card--sl">
                      <span className="op-track-card__label">Stop Loss</span>
                      <strong className="op-track-card__value tone-negative">{formatPrice(active.sl)}</strong>
                    </div>
                  </div>

                  {/* Barra visual de precio entre SL y TP */}
                  <div className="op-price-bar">
                    <span className="op-price-bar__title">Posición del precio entre niveles</span>
                    <div className="op-price-bar__track">
                      <div className="op-price-bar__range" />
                      {slPosition !== null && (
                        <span className="op-price-bar__marker op-price-bar__marker--sl" style={{ left: `${slPosition}%` }}>
                          SL
                        </span>
                      )}
                      {tpPosition !== null && (
                        <span className="op-price-bar__marker op-price-bar__marker--tp" style={{ left: `${tpPosition}%` }}>
                          TP
                        </span>
                      )}
                      {entryPosition !== null && (
                        <span className="op-price-bar__marker op-price-bar__marker--entry" style={{ left: `${entryPosition}%` }}>
                          E
                        </span>
                      )}
                      {pricePosition !== null && (
                        <span className="op-price-bar__cursor" style={{ left: `${pricePosition}%` }} />
                      )}
                    </div>
                    <div className="op-price-bar__labels">
                      <span className="tone-negative">SL {formatPrice(active.sl)}</span>
                      <span className="tone-muted">Entrada {formatPrice(active.entry)}</span>
                      <span className="tone-positive">TP {formatPrice(active.tp)}</span>
                    </div>
                  </div>

                  <div className="op-progress-wrap">
                    <span className="op-progress__label">Progreso hacia el objetivo</span>
                    <div className="op-progress">
                      <div className="op-progress__track" style={{ width: progress === null ? 0 : `${progress}%` }} />
                    </div>
                    <div className="op-progress__meta">
                      <span>Actual: {price !== null ? formatPrice(price) : "—"}</span>
                      <span>Distancia a TP: {distanceToTp !== null ? distanceToTp.toFixed(4) : "—"}</span>
                      <span>Distancia a SL: {distanceToSl !== null ? distanceToSl.toFixed(4) : "—"}</span>
                    </div>
                  </div>

                  {!isLive || connectionState !== "connected" && (
                    <p className="op-connection-warn">
                      El precio puede estar desactualizado: no hay conexión en tiempo real.
                    </p>
                  )}

                  <div className="op-actions">
                    <button
                      className="button button--ghost op-close-btn"
                      onClick={closeManual}
                      disabled={closeConfirmed}
                    >
                      Cerrar seguimiento manualmente
                    </button>
                    {closeConfirmed && (
                      <>
                        <button className="button button--primary op-yes-btn" onClick={confirmClose}>
                          Sí, cerrar
                        </button>
                        <button className="button button--ghost op-no-btn" onClick={cancelClose}>
                          Cancelar
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}

              {history.length > 0 && (
                <div className="op-history">
                  <h4 className="op-history__title">Historial de operaciones</h4>
                  {history.map((h) => (
                    <div key={h.id} className="op-hist-item">
                      <span className={`op-hist-dir tone-${h.direction === "LONG" ? "positive" : "negative"}`}>
                        {h.direction === "LONG" ? <IconArrowUp /> : <IconArrowDown />}
                        {h.direction}
                      </span>
                      <span className="op-hist__levels">{formatPrice(h.entry)}</span>
                      <span className="op-hist__result">
                        {h.exitPrice !== null ? formatPrice(h.exitPrice) : "—"}
                      </span>
                      <span className={`op-hist__status op-hist__status--${h.status}`}>
                        {STATUS_LABELS[h.status]}
                      </span>
                      <span className="op-hist__time">{formatTime(h.startedAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {confirmOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 className="modal__title">Confirmar inicio del seguimiento</h3>
            <p className="modal__msg">
              Se iniciará el seguimiento de una operación simulada con los siguientes niveles:
            </p>
            <div className="modal__summary">
              <div className="modal__row">
                <span>Dirección</span>
                <strong>{direction}</strong>
              </div>
              <div className="modal__row">
                <span>Entrada</span>
                <strong>{formatPrice(entryN)}</strong>
              </div>
              <div className="modal__row">
                <span>Take Profit</span>
                <strong>{formatPrice(tpN)}</strong>
              </div>
              <div className="modal__row">
                <span>Stop Loss</span>
                <strong>{formatPrice(slN)}</strong>
              </div>
              <div className="modal__row">
                <span>Riesgo / beneficio</span>
                <strong>{rr === null ? "—" : rr.toFixed(2)}</strong>
              </div>
            </div>
            <p className="op-disclaimer modal__disclaimer">
              Iniciar el seguimiento no envía órdenes reales a Binance ni ejecuta operaciones
              financieras.
            </p>
            <div className="modal__actions">
              <button className="button button--ghost" onClick={() => setConfirmOpen(false)}>
                Cancelar
              </button>
              <button className="button button--primary" onClick={startOperation}>
                Confirmar e iniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
