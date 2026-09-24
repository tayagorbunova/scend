import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module.ts";
import { UsersModule } from "./users/users.module.ts";

@Module({
  imports: [AuthModule, UsersModule],
})

export class AppModule {}
