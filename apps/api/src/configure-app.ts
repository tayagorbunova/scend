import { StandardSchemaValidationPipe, type NestApplicationOptions } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { mountAuth } from "./auth/index.ts";
import { CONFIG, type Config } from "./config/index.ts";

export const APP_OPTIONS: NestApplicationOptions = { bodyParser: false };

export function configureApp(app: NestExpressApplication) {
  const config = app.get<Config>(CONFIG);

  app.enableCors({ origin: config.webOrigin, credentials: true });

  app.useSecurityHeaders();

  app.enableCsrfProtection({ trustedOrigins: [config.webOrigin] });

  mountAuth(app);

  // Better Auth reads the raw request body, so JSON parsing starts after its routes.
  app.useBodyParser("json");

  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
