import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/index.ts";
import { ConfigModule } from "./config/index.ts";
import { DatabaseModule } from "./database/index.ts";

@Module({
  imports: [ConfigModule, DatabaseModule, AuthModule],
})
export class AppModule {}
