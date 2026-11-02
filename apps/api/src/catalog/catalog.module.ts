import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/index.ts";
import { CatalogService } from "./catalog.service.ts";

@Module({
  imports: [DatabaseModule],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
