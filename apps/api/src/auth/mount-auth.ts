import type { IncomingMessage, ServerResponse } from "node:http";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { toNodeHandler } from "better-auth/node";
import { AUTH, AUTH_BASE_PATH, CLIENT_IP_HEADER, type Auth } from "./create-auth.ts";

export function mountAuth(app: NestExpressApplication) {
  const handleAuth = toNodeHandler(app.get<Auth>(AUTH));

  function handleAuthRequest(request: IncomingMessage, response: ServerResponse) {
    request.headers[CLIENT_IP_HEADER] = request.socket.remoteAddress;

    return handleAuth(request, response);
  }

  app.getHttpAdapter().all(`${AUTH_BASE_PATH}/*path`, handleAuthRequest);
}
