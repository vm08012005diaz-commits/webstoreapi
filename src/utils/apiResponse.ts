import type { Response } from "express";

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ApiErrorDetails = {
  code: string;
  message: string;
  details?: unknown;
};

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
) {
  return res.status(statusCode).json({
    success: true,
    requestId: res.req.id,
    data,
  });
}

export function sendCreated<T>(res: Response, data: T) {
  return sendSuccess(res, data, 201);
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  pagination: PaginationMeta,
) {
  return res.status(200).json({
    success: true,
    requestId: res.req.id,
    data,
    pagination,
  });
}

export function sendError(
  res: Response,
  statusCode: number,
  error: ApiErrorDetails,
) {
  return res.status(statusCode).json({
    success: false,
    requestId: res.req.id,
    error,
  });
}

export function calculatePagination(
  page: number,
  limit: number,
  total: number,
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
