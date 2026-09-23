import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module.js";
import { registerAuth } from "./auth/register-auth.js";
import { loadDatabaseEnv } from "./db/database-config.js";

async function bootstrap() {
  loadDatabaseEnv();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  app.enableShutdownHooks();

  registerAuth(app);

  app.useBodyParser("json");
  app.useBodyParser("urlencoded", { extended: true });

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
