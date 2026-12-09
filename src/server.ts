import { env } from "./config/index.js";
import { logger } from "./lib/logger.js";

async function main(): Promise<void> {
  // Cargar los módulos después de validar el entorno.
  const [appModule, prismaModule] = await Promise.all([
    import("./app.js"),
    import("./lib/prisma.js"),
  ]);
  // TypeScript compila este proyecto como CommonJS. Al cargar un módulo
  // CommonJS con import() el export default puede quedar anidado en `.default`.
  const importedApp = appModule.default as
    | typeof import("./app").default
    | { default: typeof import("./app").default };
  const app =
    "default" in importedApp ? importedApp.default : importedApp;
  const { prisma } = prismaModule;

  await prisma.$connect();

  logger.info({}, "PostgreSQL conectado correctamente");

  app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT },
      "API iniciada correctamente",
    );
  });
}

main().catch((error: unknown) => {
  logger.fatal({ err: error }, "Error iniciando API");
  process.exitCode = 1;
});
