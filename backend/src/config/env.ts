function readPort(rawPort: string | undefined): number {
  const parsed = Number(rawPort ?? 4000);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return 4000;
  }
  return parsed;
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: readPort(process.env.PORT),
  serviceName: "cryptoscope-backend",
  version: process.env.npm_package_version ?? "0.1.0",
});
