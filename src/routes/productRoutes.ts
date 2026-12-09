import { Router } from "express";
import { getProductById, getProducts } from "../controllers/productController";

export const productRoutes = Router();

productRoutes.get("/", getProducts);
productRoutes.get("/:productId", getProductById);
