import { Router } from "express";
import { me } from "../controllers/authController";
import { authenticate } from "../middlewares/authenticate";

export const userRoutes = Router();

userRoutes.get("/me", authenticate, me);
