import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const receivedRequestId = req.header("x-request-id")?.trim();
  req.id = receivedRequestId || randomUUID();
  res.setHeader("x-request-id", req.id);

  const startedAt = Date.now();
  res.on("finish", () => {
    console.log(
      `${req.id} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`,
    );
  });
  next();
}
