import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { CONFIG, type Config } from "../config/index.ts";
import { DatabaseModule, DatabaseService } from "../database/index.ts";
import { AUTH, createAuth } from "./create-auth.ts";
import { OriginGuard } from "./origin.guard.ts";
import { SessionGuard } from "./session.guard.ts";

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: AUTH,
      inject: [CONFIG, DatabaseService],
      useFactory: (config: Config, database: DatabaseService) => createAuth(config, database.db),
    },
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
  exports: [AUTH],
})
export class AuthModule {}
