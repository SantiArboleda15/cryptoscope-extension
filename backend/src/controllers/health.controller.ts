import type { Request, Response } from "express";
import type { HealthResponse } from "@cryptoscope/shared";
import { env } from "../config/env";

export function getHealth(_request: Request, response: Response<HealthResponse>): void {
  response.status(200).json({
    status: "ok",
    service: env.serviceName,
    version: env.version,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
  });
}
