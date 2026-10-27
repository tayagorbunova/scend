import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/index.ts";
import { CatalogService } from "./catalog.service.ts";
import { FragrancesController } from "./fragrances.controller.ts";

@Module({
  imports: [DatabaseModule],
  controllers: [FragrancesController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
