import { Router } from "express";
import { addItem, deleteItem, showCart, updateItem } from "../controllers/cartController";
import { authenticate } from "../middlewares/authenticate";

export const cartRoutes = Router();

cartRoutes.use(authenticate);
cartRoutes.get("/", showCart);
cartRoutes.post("/items", addItem);
cartRoutes.patch("/items/:itemId", updateItem);
cartRoutes.delete("/items/:itemId", deleteItem);
