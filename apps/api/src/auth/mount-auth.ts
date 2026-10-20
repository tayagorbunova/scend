import type { IncomingMessage, ServerResponse } from "node:http";
import { HttpStatus } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { ApiErrorBody } from "@scend/contracts";
import { toNodeHandler } from "better-auth/node";
import { AUTH, AUTH_BASE_PATH, CLIENT_IP_HEADER, type Auth } from "./create-auth.ts";

const AUTH_BODY_LIMIT_BYTES = 16 * 1024;

function sendError(response: ServerResponse, status: number, body: ApiErrorBody) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

// Better Auth's node adapter reads request bodies with no size limit, so the size is checked here first.
function rejectUncheckedBody(request: IncomingMessage, response: ServerResponse) {
  const declaredLength = request.headers["content-length"];

  if (declaredLength === undefined) {
    if (request.headers["transfer-encoding"] === undefined) {
      return false;
    }

    sendError(response, HttpStatus.LENGTH_REQUIRED, {
      code: "LENGTH_REQUIRED",
      message: "Send the request body with a Content-Length header.",
    });
    return true;
  }

  if (Number(declaredLength) > AUTH_BODY_LIMIT_BYTES) {
    sendError(response, HttpStatus.PAYLOAD_TOO_LARGE, {
      code: "TOO_LARGE",
      message: `The request body is over ${AUTH_BODY_LIMIT_BYTES} bytes.`,
    });
    return true;
  }

  return false;
}

export function mountAuth(app: NestExpressApplication) {
  const handleAuth = toNodeHandler(app.get<Auth>(AUTH));

  function handleAuthRequest(request: IncomingMessage, response: ServerResponse) {
    if (rejectUncheckedBody(request, response)) {
      return;
    }

    request.headers[CLIENT_IP_HEADER] = request.socket.remoteAddress;

    return handleAuth(request, response);
  }

  app.getHttpAdapter().all(`${AUTH_BASE_PATH}/*path`, handleAuthRequest);
}
