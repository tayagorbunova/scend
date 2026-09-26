import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module.ts";
import { ImagesModule } from "./images/images.module.ts";
import { StampsModule } from "./stamps/stamps.module.ts";
import { UsersModule } from "./users/users.module.ts";

@Module({
  imports: [AuthModule, UsersModule, StampsModule, ImagesModule],
})
export class AppModule {}
