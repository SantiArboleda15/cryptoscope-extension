# CryptoScope

Extensión de Chrome (Manifest V3) para análisis técnico de futuros perpetuos de Binance. Incluye popup, dashboard, service worker, motor de indicadores, clasificación LONG/SHORT/ESPERAR, plan de riesgo y backtesting.

> Proyecto educativo. No constituye asesoramiento financiero ni ejecuta órdenes.

## Estado actual

La arquitectura del monorepositorio está establecida y es funcional. La extensión compila a `frontend/dist/` y puede cargarse en Chrome con «Cargar descomprimida».

Implementado:

- Popup con precio, ticker 24h, señal, indicadores clave y plan táctico.
- Dashboard con gráfico de velas, volumen, EMA 20/50/200, RSI, MACD, ATR, contexto de mercado, configuración y backtesting.
- Service worker con actualización periódica del badge (L/S/W) y caché de la última señal.
- Motor de análisis independiente de React: EMA, RSI, MACD, ATR, contexto, señales, stop-loss/take-profit, riesgo/beneficio y simulador.
- Cliente de las APIs públicas de Binance Futures (klines y ticker 24h).
- Persistencia de configuración con `chrome.storage.local` y fallback a `localStorage` en desarrollo web.
- Backend mínimo real con endpoint de salud, validación de JSON malformado, 404 y manejo centralizado de errores.
- Pruebas unitarias de indicadores, señales, riesgo, backtesting, configuración y backend.

Pendiente (documentado, no simulado):

- Content script.
- API propia de análisis consumida por la extensión.
- Persistencia de historiales o base de datos.
- Autenticación.
- Notificaciones y alertas.
- Lint dedicado (hoy las validaciones son TypeScript, pruebas y build).

## Arquitectura

```text
cryptoscope-extension/
├── frontend/
│   ├── public/
│   │   ├── manifest.json
│   │   └── icons/
│   ├── scripts/
│   │   └── generate-icons.mjs
│   ├── src/
│   │   ├── analysis/          # Indicadores, contexto, señales, riesgo y backtest
│   │   ├── background/        # Service worker MV3
│   │   ├── components/        # Componentes visuales reutilizables
│   │   ├── dashboard/         # Entrada y vista del dashboard
│   │   ├── hooks/             # useMarketData, useSettings
│   │   ├── popup/             # Entrada y vista del popup
│   │   ├── services/          # Binance, configuración y runtime de extensión
│   │   ├── styles/            # Tema global
│   │   ├── types/             # Tipos propios del frontend
│   │   └── utils/             # Formato y opciones de UI
│   ├── tests/
│   ├── dashboard.html
│   ├── popup.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   ├── package.json
│   ├── tsconfig.json
│   └── tsconfig.build.json
├── shared/
│   └── src/
│       ├── index.ts
│       └── types/
├── docs/
├── package.json
├── package-lock.json
├── tsconfig.base.json
└── README.md
```

### Responsabilidades

- `frontend/`: todo el código de la extensión. Compila a `frontend/dist/`, con `manifest.json` en la raíz del artefacto.
- `backend/`: servidor independiente preparado para futuras APIs. No es necesario para la versión actual y no se consume desde la extensión.
- `shared/`: contratos TypeScript compartidos (velas, indicadores, señales, backtest, configuración y API). No contiene código interno de ninguno de los otros paquetes.
- `docs/`: decisiones de arquitectura, estado y verificaciones.

No se crearon carpetas vacías de `services` o `repositories` en el backend porque todavía no existe una necesidad funcional que las justifique. Tampoco se agregó base de datos ni autenticación.

## Requisitos

- Node.js >= 22.12.0 (probado con Node 24.18.0).
- npm >= 10.
- Chrome >= 116.

## Comandos

Desde la raíz del repositorio:

| Comando | Descripción |
| --- | --- |
| `npm install` | Instala todas las dependencias del monorepositorio. |
| `npm run dev` | Inicia Vite para el frontend. |
| `npm run build` | Compila la extensión en `frontend/dist/`. |
| `npm run build:all` | Compila frontend y backend. |
| `npm test` | Ejecuta las pruebas de todos los paquetes. |
| `npm run typecheck` | Comprueba tipos en `shared`, `frontend` y `backend`. |
| `npm run check` | Ejecuta typecheck, pruebas y build del frontend. |
| `npm run dev:backend` | Inicia el backend en modo desarrollo. |
| `npm run icons` | Regenera los iconos PNG del manifest. |

## Instalación y desarrollo

```bash
npm install
npm run dev
```

Vite abre una vista web del popup en `http://localhost:5173/popup.html`. El dashboard está en `/dashboard.html`. En este modo no existen las APIs de Chrome; la configuración usa `localStorage` y el service worker no se ejecuta.

Para probar el service worker, el badge y la carga real como extensión, usa el build de producción.

## Compilar y cargar la extensión

```bash
npm run build
```

El resultado queda en `frontend/dist/`:

```text
frontend/dist/
├── manifest.json
├── popup.html
├── dashboard.html
├── background.js
├── assets/
└── icons/
```

Pasos en Chrome:

1. Abre `chrome://extensions`.
2. Activa «Modo de desarrollador».
3. Pulsa «Cargar descomprimida».
4. Selecciona la carpeta `frontend/dist`.

La extensión solicita:

- `storage`: guardar la configuración y la última señal.
- `alarms`: refrescar el badge periódicamente.
- `https://fapi.binance.com/*`: consultar velas y ticker públicos de Binance Futures.

## Cómo funciona el análisis

1. `frontend/src/services/binance.ts` descarga velas y ticker 24h.
2. `frontend/src/analysis/indicators/` calcula EMA 20/50/200, RSI 14, MACD (12/26/9) y ATR 14.
3. `context.ts` clasifica tendencia (alcista, bajista, lateral) y volatilidad.
4. `signal-engine.ts` puntúa cinco factores con pesos relativos:
   - Cruce de EMAs: 30.
   - Precio frente a EMA 200: 20.
   - Histograma MACD: 20.
   - RSI: 15.
   - Momentum de 10 velas: 15.
5. La señal es LONG con score >= 35, SHORT con score <= -35 y ESPERAR en el resto.
6. `risk.ts` calcula stop-loss con ATR, take-profit según la relación riesgo/beneficio y tamaño teórico de posición.
7. `backtest.ts` recorre el histórico sin lookahead, aplica comisiones y límites de apalancamiento, y devuelve métricas y operaciones.

Los componentes React solo presentan información y gestionan interacción; no calculan indicadores ni señales.

## Configuración

Valores por defecto:

- Símbolo: `BTCUSDT`.
- Temporalidad: `15m`.
- Refresco: 20 segundos (mínimo 5).
- Capital: 1000 USDT.
- Riesgo por operación: 1%.
- Relación riesgo/beneficio: 2.
- Multiplicador ATR del stop: 1.5.
- Comisión de backtest: 0.05% por lado.

Se puede cambiar desde el dashboard y se sincroniza entre popup, dashboard y service worker mediante `chrome.storage.local`.

## Backend

El backend es un scaffold real, no un conjunto de endpoints ficticios. Expone únicamente:

- `GET /api/health` con el contrato `HealthResponse`.
- Respuestas JSON estructuradas para 404 y errores.
- Validación de JSON malformado con respuesta 400.

```bash
npm run dev:backend
# http://localhost:4000/api/health
```

No se consume desde la extensión porque la primera versión realiza el análisis localmente. Cuando exista una API de análisis, persistencia o autenticación real, se agregarán las capas `services/` y `repositories/` correspondientes.

## Documentación

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/status.md`](docs/status.md)

## Aviso

Los datos provienen de endpoints públicos de Binance Futures. Las señales, niveles y resultados de backtesting son cálculos técnicos teóricos. No hay ejecución de órdenes ni garantía de resultados.
