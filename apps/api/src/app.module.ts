import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module.ts";
import { StampsModule } from "./stamps/stamps.module.ts";
import { StorageModule } from "./storage/storage.module.ts";
import { UsersModule } from "./users/users.module.ts";

@Module({
  imports: [AuthModule, UsersModule, StampsModule, StorageModule],
})
export class AppModule {}
