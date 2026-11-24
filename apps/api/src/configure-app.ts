import { StandardSchemaValidationPipe, type NestApplicationOptions } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { mountAuth } from "./auth/mount-auth.ts";
import { CONFIG, type Config } from "./config/config.ts";

export const APP_OPTIONS: NestApplicationOptions = { bodyParser: false };

export function configureApp(app: NestExpressApplication) {
  const config = app.get<Config>(CONFIG);

  app.enableCors({ origin: config.webOrigin, credentials: true });

  app.useSecurityHeaders();

  app.enableCsrfProtection({ trustedOrigins: [config.webOrigin] });

  mountAuth(app);

  app.useBodyParser("json");

  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
