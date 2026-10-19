import { Module } from "@nestjs/common";
import { ConfigModule } from "./config/index.ts";
import { DatabaseModule } from "./database/index.ts";

@Module({
  imports: [ConfigModule, DatabaseModule],
})
export class AppModule {}
