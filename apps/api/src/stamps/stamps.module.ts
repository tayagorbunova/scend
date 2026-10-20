import { Module } from "@nestjs/common";
import { CatalogModule } from "../catalog/index.ts";
import { DatabaseModule } from "../database/index.ts";
import { ImagesModule } from "../images/index.ts";
import { StampsController } from "./stamps.controller.ts";
import { StampsService } from "./stamps.service.ts";

@Module({
  imports: [DatabaseModule, CatalogModule, ImagesModule],
  controllers: [StampsController],
  providers: [StampsService],
})
export class StampsModule {}
