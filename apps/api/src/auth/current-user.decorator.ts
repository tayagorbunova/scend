import { createParamDecorator } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import type { RequestWithUser, SessionUser } from "./session-user.ts";

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUser => {
    const { user } = context.switchToHttp().getRequest<RequestWithUser>();

    if (!user) {
      throw new Error("CurrentUser is used on a route that the session guard doesn't protect");
    }

    return user;
  },
);
