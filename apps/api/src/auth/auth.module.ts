import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { DatabaseModule } from "../db/database.module.ts";
import { AuthService } from "./auth.service.ts";
import { AuthGuard } from "./auth.guard.ts";
import { OriginGuard } from "./origin.guard.ts";

@Module({
  imports: [DatabaseModule],
  providers: [
    AuthService,
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
