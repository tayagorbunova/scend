import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module.ts";
import { registerAuth } from "./auth/register-auth.ts";
import { loadEnv } from "./load-env.ts";

async function bootstrap() {
  loadEnv();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  app.enableShutdownHooks();

  registerAuth(app);

  app.useBodyParser("json");

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
