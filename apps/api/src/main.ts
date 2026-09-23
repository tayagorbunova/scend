import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { loadDatabaseEnv } from "./db/database-config.js";

async function bootstrap() {
  loadDatabaseEnv();

  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
