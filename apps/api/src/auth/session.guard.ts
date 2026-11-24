import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import { fromNodeHeaders } from "better-auth/node";
import type { ServerResponse } from "node:http";
import { ApiException } from "../errors/api.exception.ts";
import { AUTH, type Auth } from "./create-auth.ts";
import type { RequestWithUser } from "./session-user.ts";

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(@Inject(AUTH) private readonly auth: Auth) {}

  async canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithUser>();
    const response = http.getResponse<ServerResponse>();

    response.setHeader("Cache-Control", "private, no-store");

    const session = await this.auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
      returnHeaders: true,
    });

    for (const cookie of session.headers.getSetCookie()) {
      response.appendHeader("Set-Cookie", cookie);
    }

    if (!session.response) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Sign in to continue.");
    }

    request.user = session.response.user;

    return true;
  }
}
