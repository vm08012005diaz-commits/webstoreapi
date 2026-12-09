import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import { verifyAccessToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";

// Comprueba el token y el estado del usuario en cada petición protegida.
export const authenticate: RequestHandler = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(
        "Token de autenticación requerido",
        401,
        "AUTH_TOKEN_REQUIRED",
      );
    }

    const match = /^Bearer ([^\s]+)$/i.exec(authorization);

    if (!match) {
      throw new AppError(
        "Formato de autorización inválido",
        401,
        "AUTH_TOKEN_INVALID",
      );
    }

    let payload: ReturnType<typeof verifyAccessToken>;

    try {
      payload = verifyAccessToken(match[1]);
    } catch (error) {
      if (error instanceof Error && error.name === "TokenExpiredError") {
        throw new AppError(
          "El token ha expirado",
          401,
          "AUTH_TOKEN_EXPIRED",
        );
      }

      if (
        error instanceof SyntaxError ||
        (error instanceof Error &&
          (error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"))
      ) {
        throw new AppError(
          "Token de autenticación inválido",
          401,
          "AUTH_TOKEN_INVALID",
        );
      }

      throw error;
    }

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !/^[1-9]\d*$/.test(payload.sub)
    ) {
      throw new AppError(
        "Token de autenticación inválido",
        401,
        "AUTH_TOKEN_INVALID",
      );
    }

    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId)) {
      throw new AppError(
        "Identificador de usuario inválido",
        401,
        "AUTH_TOKEN_INVALID",
      );
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { status: true },
    });

    if (!user || user.status !== "active") {
      throw new AppError(
        "Usuario inactivo o inexistente",
        401,
        "USER_NOT_AVAILABLE",
      );
    }

    res.locals.auth = { userId };
    res.locals.authenticatedUserId = userId;
    next();
  } catch (error) {
    next(error);
  }
};
