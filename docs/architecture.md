# Arquitectura de CryptoScope

## Objetivo

Mantener una separación estricta entre la extensión de Chrome, el backend y los contratos compartidos, con la lógica de negocio aislada de React y preparada para pruebas independientes.

## Monorepositorio

Se usa npm workspaces con tres paquetes:

| Paquete | Nombre | Responsabilidad |
| --- | --- | --- |
| `frontend` | `@cryptoscope/frontend` | Extensión MV3: popup, dashboard, service worker, análisis y servicios de mercado. |
| `backend` | `@cryptoscope/backend` | Servidor Express mínimo, independiente y preparado para futuras APIs. |
| `shared` | `@cryptoscope/shared` | Tipos y contratos TypeScript comunes. |

El único `package-lock.json` está en la raíz. Las dependencias se declaran en cada paquete.

## Reglas de dependencias

- `frontend` puede importar `shared`.
- `backend` puede importar `shared`.
- `shared` no importa código de `frontend` ni de `backend`.
- `frontend` y `backend` no se importan entre sí.
- Los imports desde `shared` son contratos públicos (`@cryptoscope/shared`), no rutas internas de otro paquete.

`shared` se consume como código TypeScript fuente. En el frontend Vite lo transforma; en el backend solo se usan imports de tipo, que TypeScript elimina del JavaScript emitido.

## Frontend

### Puntos de entrada

- `popup.html` → `src/popup/main.tsx` → `PopupApp`.
- `dashboard.html` → `src/dashboard/main.tsx` → `DashboardApp`.
- `src/background/service-worker.ts` → `background.js` en el build.

Vite compila los tres puntos de entrada. `public/manifest.json` y `public/icons/` se copian a la raíz de `dist/`.

### Capas

- `analysis/`: matemáticas y reglas de negocio puras. No importa React.
- `services/`: acceso a Binance, configuración y APIs de Chrome.
- `hooks/`: orquestación de estado y refresco para las vistas.
- `components/`: presentación reutilizable.
- `popup/` y `dashboard/`: composición de pantallas.
- `types/` y `utils/`: soporte local del frontend.
- `styles/`: tema global.

### Flujo de datos

```text
Binance Futures (klines + ticker)
        ↓
services/binance.ts
        ↓
hooks/useMarketData.ts
        ↓
analysis/indicators → analysis/context → analysis/signal-engine → analysis/risk
        ↓
components + popup/dashboard
```

El service worker reutiliza los mismos módulos de análisis y el mismo cliente de Binance para actualizar el badge, sin duplicar lógica.

### Service worker

- Inicializa la configuración en la primera instalación.
- Crea una alarma de refresco coherente con `autoRefreshSeconds`.
- Actualiza el badge con `L`, `S` o `W` y cachea la última señal en `chrome.storage.local`.
- Responde a mensajes `PING`, `REFRESH_BADGE` y `GET_LAST_SIGNAL`.
- Se recalcula al cambiar la configuración.

### Lógica de análisis

- `indicators/ema.ts`: EMA con semilla SMA.
- `indicators/rsi.ts`: RSI de Wilder.
- `indicators/macd.ts`: MACD y línea de señal.
- `indicators/atr.ts`: true range y suavizado de Wilder.
- `context.ts`: tendencia, volatilidad, momentum y resumen.
- `signal-engine.ts`: factores ponderados, score, confianza y dirección.
- `risk.ts`: stop-loss por ATR, take-profit, riesgo monetario, tamaño y R/B.
- `backtest.ts`: simulación barra a barra, comisiones, apalancamiento máximo, stop/target y métricas.

## Backend

El backend no participa en la primera versión funcional de la extensión. Se deja un servidor real y pequeño:

- `config/env.ts`: puerto y metadatos.
- `controllers/health.controller.ts`: endpoint de salud.
- `routes/health.routes.ts`: montaje de `/api/health`.
- `middleware/`: 404, JSON inválido y errores centralizados.
- `app.ts`: composición de Express.
- `server.ts`: arranque y cierre ordenado.

No hay base de datos, autenticación, servicios de negocio ni repositorios porque no existe todavía un requisito concreto. Crear esos elementos ahora sería código ficticio.

## Shared

Contratos actuales:

- Mercado: `Candle`, `Ticker`, `MarketSnapshot`, `Timeframe`.
- Indicadores: `IndicatorSet`, `MacdValue`, configuración.
- Señales: `TradeSignal`, `SignalFactor`, `MarketContext`, `TradePlan`, riesgo.
- Backtesting: parámetros, operaciones y resultado.
- Configuración: `ExtensionSettings`.
- API: `HealthResponse`, `ApiErrorResponse`, contratos de análisis futuro.

## Build de producción

`npm run build` en la raíz ejecuta:

1. Generación de iconos PNG.
2. Comprobación de tipos del frontend.
3. Build de Vite con los tres puntos de entrada.

Salida esperada:

```text
frontend/dist/
├── manifest.json
├── popup.html
├── dashboard.html
├── background.js
├── assets/
└── icons/
```

Las rutas de assets son relativas al origen de la extensión, por lo que funcionan al cargar `frontend/dist` como extensión descomprimida.
