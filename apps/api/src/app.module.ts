import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/index.ts";
import { CatalogModule } from "./catalog/index.ts";
import { ConfigModule } from "./config/index.ts";
import { DatabaseModule } from "./database/index.ts";
import { ErrorsModule } from "./errors/index.ts";

@Module({
  imports: [ConfigModule, DatabaseModule, ErrorsModule, AuthModule, CatalogModule],
})
export class AppModule {}
