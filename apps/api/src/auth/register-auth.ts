import type { NestExpressApplication } from "@nestjs/platform-express";
import { toNodeHandler } from "better-auth/node";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service.ts";

export function registerAuth(app: NestExpressApplication) {
  const authService = app.get(AuthService);
  const handler = toNodeHandler(authService.auth);

  app.enableCors({
    origin: authService.config.webOrigin,
    credentials: true,
  });

  function handleAuthRequest(request: Request, response: Response) {
    request.headers["x-scend-client-ip"] = request.socket.remoteAddress;

    return handler(request, response);
  }

  app.getHttpAdapter().getInstance().all("/api/auth/*path", handleAuthRequest);
}
