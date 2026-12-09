import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError";
import { findProduct, listProducts } from "../services/productService";
import { sendSuccess } from "../utils/apiResponse";
import { productParamsSchema } from "../validators/storeSchemas";

export const getProducts: RequestHandler = async (_req, res) => {
  sendSuccess(res, await listProducts());
};

export const getProductById: RequestHandler = async (req, res) => {
  const { productId } = productParamsSchema.parse(req.params);
  const product = await findProduct(productId);
  if (!product) throw new AppError("Producto no encontrado", 404, "PRODUCT_NOT_FOUND");
  sendSuccess(res, product);
};
