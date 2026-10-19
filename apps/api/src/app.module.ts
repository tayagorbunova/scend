import { Module } from "@nestjs/common";
import { ConfigModule } from "./config/index.ts";

@Module({
  imports: [ConfigModule],
})
export class AppModule {}
