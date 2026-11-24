import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module.ts";
import { CatalogModule } from "./catalog/catalog.module.ts";
import { ConfigModule } from "./config/config.module.ts";
import { DatabaseModule } from "./database/database.module.ts";
import { ErrorsModule } from "./errors/errors.module.ts";
import { ImagesModule } from "./images/images.module.ts";
import { StampsModule } from "./stamps/stamps.module.ts";

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    ErrorsModule,
    AuthModule,
    CatalogModule,
    ImagesModule,
    StampsModule,
  ],
})
export class AppModule {}
