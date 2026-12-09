import type cors from "cors";
import { env } from "./env";

export const corsOptions: cors.CorsOptions = {
  origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN.split(","),
  credentials: true,
};
