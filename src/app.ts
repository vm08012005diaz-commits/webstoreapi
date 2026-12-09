import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import { apiRateLimiter } from "./middlewares/rateLimiter";
import { requestLogger } from "./middlewares/requestLogger";
import path from "node:path";
import { authRoutes } from "./routes/authRoutes";
import { userRoutes } from "./routes/userRoutes";
import { productRoutes } from "./routes/productRoutes";
import { cartRoutes } from "./routes/cartRoutes";

const app = express();

const corsOptions: cors.CorsOptions = {
  origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN.split(","),
  credentials: true,
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(requestLogger);
app.use(apiRateLimiter);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "webstore-api",
    timestamp: new Date().toISOString(),
  });
});

app.set(
  "trust proxy",
  env.TRUST_PROXY === "loopback" ? "loopback" : false,
);

app.get("/debug/ip", (req, res) => {
  res.json({
    ip: req.ip,
    ips: req.ips,
    trustProxy: req.app.get("trust proxy"),
    forwardedFor: req.headers["x-forwarded-for"] ?? null,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use(express.static(path.resolve("public")));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
