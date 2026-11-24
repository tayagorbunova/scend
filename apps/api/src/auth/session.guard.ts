import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { fromNodeHeaders } from "better-auth/node";
import type { ServerResponse } from "node:http";
import { ApiException } from "../errors/api.exception.ts";
import { AUTH, type Auth } from "./create-auth.ts";
import { PUBLIC_ROUTE } from "./public.decorator.ts";
import type { RequestWithUser } from "./session-user.ts";

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(AUTH) private readonly auth: Auth,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(PUBLIC_ROUTE, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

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
