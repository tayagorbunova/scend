import { Controller, Get } from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator.js";
import type { SessionUser } from "../auth/auth.types.js";

@Controller("users")
export class UsersController {
  @Get("me")
  getCurrentUser(@CurrentUser() user: SessionUser) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
    };
  }
}
