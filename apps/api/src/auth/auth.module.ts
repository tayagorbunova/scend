import { Module } from "@nestjs/common";
import { CONFIG, type Config } from "../config/index.ts";
import { DatabaseModule, DatabaseService } from "../database/index.ts";
import { AUTH, createAuth } from "./create-auth.ts";

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: AUTH,
      inject: [CONFIG, DatabaseService],
      useFactory: (config: Config, database: DatabaseService) => createAuth(config, database.db),
    },
  ],
  exports: [AUTH],
})
export class AuthModule {}
