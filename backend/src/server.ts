import { app } from "./app";
import { env } from "./config/env";

const server = app.listen(env.port, () => {
  console.log(
    `[CryptoScope] Backend escuchando en http://localhost:${env.port} (${env.nodeEnv})`,
  );
});

function shutdown(signal: string): void {
  console.log(`[CryptoScope] Recibida señal ${signal}. Cerrando servidor...`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
