import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { CONFIG, type Config } from "../config/config.ts";
import { DatabaseModule } from "../database/database.module.ts";
import { DatabaseService } from "../database/database.service.ts";
import { AUTH, createAuth } from "./create-auth.ts";
import { SessionGuard } from "./session.guard.ts";

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: AUTH,
      inject: [CONFIG, DatabaseService],
      useFactory: (config: Config, database: DatabaseService) => createAuth(config, database.db),
    },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
})
export class AuthModule {}
