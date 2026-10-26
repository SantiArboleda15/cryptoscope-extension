import type { ErrorRequestHandler } from "express";
import type { ApiErrorResponse } from "@cryptoscope/shared";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

function isJsonParseError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: number }).status === 400
  );
}

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (response.headersSent) {
    return;
  }

  if (isJsonParseError(error)) {
    const body: ApiErrorResponse = {
      error: {
        code: "INVALID_JSON",
        message: "El cuerpo de la solicitud no contiene JSON válido.",
      },
    };
    response.status(400).json(body);
    return;
  }

  if (error instanceof HttpError) {
    const body: ApiErrorResponse = {
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
    response.status(error.status).json(body);
    return;
  }

  console.error("[CryptoScope] Error no controlado:", error);
  const body: ApiErrorResponse = {
    error: {
      code: "INTERNAL_ERROR",
      message: "Se produjo un error interno en el servidor.",
    },
  };
  response.status(500).json(body);
};
