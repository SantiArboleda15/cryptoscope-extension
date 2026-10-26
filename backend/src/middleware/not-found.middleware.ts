import type { RequestHandler } from "express";
import type { ApiErrorResponse } from "@cryptoscope/shared";

export const notFoundHandler: RequestHandler = (request, response) => {
  const body: ApiErrorResponse = {
    error: {
      code: "NOT_FOUND",
      message: `Ruta no encontrada: ${request.method} ${request.originalUrl}`,
    },
  };
  response.status(404).json(body);
};
