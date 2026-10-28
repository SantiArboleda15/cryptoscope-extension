import { describe, it, expect } from "vitest";
import {
  validateOperation,
  computeOperationMetrics,
  detectTpSl,
  computeOperationResult,
  qualityColor,
  type Direction,
} from "../src/utils/operation";

describe("validación de operación", () => {
  it("acepta una operación LONG correcta", () => {
    const result = validateOperation({
      direction: "LONG",
      entry: "100",
      tp: "110",
      sl: "95",
      maxRisk: "50",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("acepta una operación SHORT correcta", () => {
    const result = validateOperation({
      direction: "SHORT",
      entry: "100",
      tp: "90",
      sl: "105",
      maxRisk: "",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("rechaza niveles invertidos en LONG (TP por debajo de entrada)", () => {
    const result = validateOperation({
      direction: "LONG",
      entry: "100",
      tp: "90",
      sl: "95",
      maxRisk: "",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.tp).toBeDefined();
  });

  it("rechaza niveles invertidos en SHORT (TP por encima de entrada)", () => {
    const result = validateOperation({
      direction: "SHORT",
      entry: "100",
      tp: "110",
      sl: "105",
      maxRisk: "",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.tp).toBeDefined();
  });

  it("rechaza campos vacíos", () => {
    const result = validateOperation({
      direction: "LONG",
      entry: "",
      tp: "",
      sl: "",
      maxRisk: "",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.entry).toBeDefined();
    expect(result.errors.tp).toBeDefined();
    expect(result.errors.sl).toBeDefined();
  });

  it("rechaza TP e SL que coincidan con la entrada", () => {
    const result = validateOperation({
      direction: "LONG",
      entry: "100",
      tp: "100",
      sl: "95",
      maxRisk: "",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.tp).toBeDefined();
  });

  it("evita división por cero con riesgo cero", () => {
    const metrics = computeOperationMetrics({ entry: 100, tp: 110, sl: 100, maxRisk: 50 });
    expect(metrics.riskDistance).toBe(0);
    expect(metrics.rr).toBeNull();
    expect(metrics.qty).toBeNull();
  });
});

describe("cálculo de riesgo/beneficio y métricas", () => {
  it("calcula RR = 2 para LONG con TP 110, SL 95, entrada 100", () => {
    const metrics = computeOperationMetrics({
      entry: 100,
      tp: 110,
      sl: 95,
      maxRisk: 50,
    });
    expect(metrics.riskDistance).toBe(5);
    expect(metrics.rewardDistance).toBe(10);
    expect(metrics.rr).toBe(2);
    expect(metrics.riskPct).toBe(5);
    expect(metrics.rewardPct).toBe(10);
    expect(metrics.qty).toBe(10);
    expect(metrics.gainEst).toBe(100);
    expect(metrics.lossEst).toBe(50);
  });
});

describe("detección de Take Profit y Stop Loss", () => {
  it("detecta TP para LONG cuando precio alcanza o supera TP", () => {
    expect(detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 110 }).tpHit).toBe(true);
    expect(detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 115 }).tpHit).toBe(true);
    expect(detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 109 }).tpHit).toBe(false);
  });

  it("detecta SL para LONG cuando precio cae por debajo de SL", () => {
    expect(detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 95 }).slHit).toBe(true);
    expect(detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 90 }).slHit).toBe(true);
    expect(detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 96 }).slHit).toBe(false);
  });

  it("detecta TP para SHORT cuando precio alcanza o cae por debajo de TP", () => {
    expect(detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 90 }).tpHit).toBe(true);
    expect(detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 85 }).tpHit).toBe(true);
    expect(detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 91 }).tpHit).toBe(false);
  });

  it("detecta SL para SHORT cuando precio alcanza o supera SL", () => {
    expect(detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 105 }).slHit).toBe(true);
    expect(detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 110 }).slHit).toBe(true);
    expect(detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 104 }).slHit).toBe(false);
  });

  it("no activa TP ni SL cuando el precio está entre ambos niveles", () => {
    const long = detectTpSl({ direction: "LONG", entry: 100, tp: 110, sl: 95, price: 100 });
    expect(long.tpHit).toBe(false);
    expect(long.slHit).toBe(false);

    const short = detectTpSl({ direction: "SHORT", entry: 100, tp: 90, sl: 105, price: 100 });
    expect(short.tpHit).toBe(false);
    expect(short.slHit).toBe(false);
  });
});

describe("color del indicador de calidad", () => {
  it("verde para puntuación >= 70", () => {
    expect(qualityColor(70, false, false)).toBe("#22C55E");
    expect(qualityColor(85, false, false)).toBe("#22C55E");
  });
  it("ámbar para puntuación >= 40 y < 70", () => {
    expect(qualityColor(40, false, false)).toBe("#F59F0B");
    expect(qualityColor(60, false, false)).toBe("#F59F0B");
  });
  it("rojo para puntuación < 40", () => {
    expect(qualityColor(39, false, false)).toBe("#FF303B");
    expect(qualityColor(0, false, false)).toBe("#FF303B");
  });
  it("rojo para evaluación desfavorable", () => {
    expect(qualityColor(80, false, true)).toBe("#FF303B");
  });
  it("gris cuando faltan datos", () => {
    expect(qualityColor(0, true, false)).toBe("#929292");
  });
});
describe("resultado estimado de la operación", () => {
  it("calcula resultado positivo al alcanzar TP en LONG", () => {
    const result = computeOperationResult({
      entry: 100,
      exitPrice: 110,
      maxRisk: 50,
      riskDistance: 5,
    });
    expect(result).toBeCloseTo(100);
  });

  it("calcula resultado negativo al alcanzar SL en LONG", () => {
    const result = computeOperationResult({
      entry: 100,
      exitPrice: 95,
      maxRisk: 50,
      riskDistance: 5,
    });
    expect(result).toBeCloseTo(50);
  });

  it("devuelve null cuando falta riesgo o distancia", () => {
    expect(computeOperationResult({ entry: 100, exitPrice: 110, maxRisk: null, riskDistance: 5 })).toBeNull();
    expect(computeOperationResult({ entry: 100, exitPrice: 110, maxRisk: 50, riskDistance: null })).toBeNull();
  });
});
