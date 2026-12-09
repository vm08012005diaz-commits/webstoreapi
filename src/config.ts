import "dotenv/config";

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3000),
  TRUST_PROXY: process.env.TRUST_PROXY === "loopback" ? "loopback" : undefined,
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "*",
};
