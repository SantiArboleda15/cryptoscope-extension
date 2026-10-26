# Estado y verificaciones

Verificado el 2026-10-26 con Node 24.18.0 y npm 11.16.0.

## Implementado

### Extensión

- Manifest V3 con popup, service worker, iconos y permisos mínimos.
- Popup funcional con:
  - selección de símbolo y temporalidad;
  - precio y ticker 24h;
  - señal LONG/SHORT/ESPERAR;
  - RSI, ATR y tendencia;
  - entrada, stop, objetivo y R/B.
- Dashboard funcional con:
  - cinco tarjetas de resumen;
  - gráfico SVG de velas con volumen, EMA 20/50/200, hover y crosshair;
  - panel de señal y factores;
  - plan táctico de riesgo;
  - lectura de indicadores y contexto;
  - configuración persistente;
  - backtesting con métricas y operaciones recientes.
- Service worker con badge, alarma, caché de señal y mensajes.
- Refresco automático configurable entre 5 y 300 segundos.
- Manejo de errores de red y respuestas inválidas de Binance.

### Análisis

- EMA, RSI, MACD y ATR probados de forma independiente.
- Contexto de tendencia y volatilidad.
- Motor de señales con cinco factores ponderados.
- Stop-loss por ATR, take-profit por R/B y tamaño teórico.
- Backtesting con comisiones, apalancamiento máximo y filtros de confianza/tendencia.
- Pruebas de mercado alcista, bajista y lateral.

### Backend

- Servidor Express independiente.
- `GET /api/health` real.
- 404 estructurado.
- Error 400 para JSON malformado.
- Manejo centralizado de errores.
- Build CommonJS a `backend/dist/`.
- Pruebas con Supertest.

### Contratos

- Tipos de velas, ticker, indicadores, señales, riesgo, backtest, configuración y API en `shared/`.

## Pendiente

- Content script: no implementado porque la primera versión no lo requiere.
- API propia de análisis: pendiente de una necesidad concreta.
- Persistencia de historiales: sin base de datos hasta que exista requisito.
- Autenticación: no hay funcionalidad que la necesite todavía.
- Notificaciones push o alertas de precio.
- Lint con ESLint/Prettier.
- Pruebas de componentes React con DOM (hoy se prueban las funciones puras).
- Pruebas E2E de carga de la extensión en Chrome.

## Verificaciones ejecutadas

| Verificación | Comando | Resultado |
| --- | --- | --- |
| Workspaces y lockfile | `npm install` | Correcto. Un único `package-lock.json` en la raíz. |
| Auditoría de dependencias | `npm audit` | 0 vulnerabilidades. |
| Tipos de todos los paquetes | `npm run typecheck` | Correcto en `shared`, `frontend` y `backend`. |
| Pruebas frontend | `npm test` | 5 archivos, 21 pruebas aprobadas. |
| Pruebas backend | `npm test` | 1 archivo, 3 pruebas aprobadas. |
| Build completo | `npm run build:all` | Correcto. |
| Build de extensión | `npm run build` | Correcto. |
| `dist/manifest.json` | `Test-Path` | Existe. |
| Popup, dashboard y worker | inspección de `dist/` | `popup.html`, `dashboard.html`, `background.js` presentes. |
| Iconos | inspección de `dist/icons` | 16, 32, 48 y 128 px presentes. |
| Rutas de producción | `vite preview` + peticiones HTTP | popup, dashboard, manifest, JS y CSS responden 200. |
| Backend compilado | `node dist/app.js` + `fetch` | `/api/health` responde 200 con contrato válido. |
| API de Binance | `fetch` a `fapi.binance.com` | Responde 200 con klines. |

## Limitaciones conocidas

- Binance Futures puede estar bloqueado en algunas regiones; la UI muestra el error y permite reintentar.
- El backtest no modela slippage, financiación ni liquidez.
- El análisis es educativo y no ejecuta operaciones.
- El service worker usa módulos ES; requiere Chrome 116 o superior.
- El badge usa `L`, `S` y `W` para evitar problemas de ancho en Chrome.

## Próximos pasos sugeridos

1. Añadir pruebas de componentes con Testing Library y jsdom.
2. Implementar un content script solo cuando exista una historia de usuario concreta.
3. Diseñar la API de análisis en `shared` antes de implementarla en el backend.
4. Incorporar persistencia únicamente cuando se necesiten historiales o configuraciones por usuario.
