import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import { addCartItem, getCart, removeCartItem, updateCartItem } from "../services/cartService";
import { sendCreated, sendSuccess } from "../utils/apiResponse";
import { addCartItemSchema, cartItemParamsSchema, updateCartItemSchema } from "../validators/storeSchemas";

function authenticatedUserId(res: Parameters<RequestHandler>[1]) {
  const userId = res.locals.auth?.userId;
  if (!userId) throw new AppError("Usuario no disponible", 401, "USER_NOT_AVAILABLE");
  return userId;
}

export const showCart: RequestHandler = async (_req, res) => {
  sendSuccess(res, await getCart(authenticatedUserId(res)));
};

export const addItem: RequestHandler = async (req, res) => {
  const input = addCartItemSchema.parse(req.body);
  sendCreated(res, await addCartItem(authenticatedUserId(res), input));
};

export const updateItem: RequestHandler = async (req, res) => {
  const { itemId } = cartItemParamsSchema.parse(req.params);
  const { quantity } = updateCartItemSchema.parse(req.body);
  sendSuccess(res, await updateCartItem(authenticatedUserId(res), itemId, quantity));
};

export const deleteItem: RequestHandler = async (req, res) => {
  const { itemId } = cartItemParamsSchema.parse(req.params);
  sendSuccess(res, await removeCartItem(authenticatedUserId(res), itemId));
};
