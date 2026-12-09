import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import { getCurrentUser, loginUser, registerUser } from "../services/authService";
import { sendCreated, sendSuccess } from "../utils/apiResponse";
import { loginSchema, registerSchema } from "../validators/authSchemas";

export const register: RequestHandler = async (req, res) => {
  const user = await registerUser(registerSchema.parse(req.body));
  sendCreated(res, user);
};

export const login: RequestHandler = async (req, res) => {
  const session = await loginUser(loginSchema.parse(req.body));
  sendSuccess(res, session);
};

export const me: RequestHandler = async (_req, res) => {
  const userId = res.locals.auth?.userId;
  if (!userId) throw new AppError("Usuario no disponible", 401, "USER_NOT_AVAILABLE");

  const user = await getCurrentUser(userId);
  if (!user) throw new AppError("Usuario no disponible", 401, "USER_NOT_AVAILABLE");

  sendSuccess(res, {
    ...user,
    roles: user.user_roles.map((item) => item.roles.name),
    user_roles: undefined,
  });
};
