import { StandardSchemaValidationPipe } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { registerAuth } from "./auth/register-auth.ts";

export function configureApp(app: NestExpressApplication) {
  registerAuth(app);

  app.useBodyParser("json");

  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
