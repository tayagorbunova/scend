import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/index.ts";
import { CatalogService } from "./catalog.service.ts";
import { PerfumesController } from "./perfumes.controller.ts";

@Module({
  imports: [DatabaseModule],
  controllers: [PerfumesController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
