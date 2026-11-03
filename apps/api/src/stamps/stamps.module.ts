import { Module } from "@nestjs/common";
import { CatalogModule } from "../catalog/index.ts";
import { DatabaseModule } from "../database/index.ts";
import { ImagesModule } from "../images/index.ts";
import { DiaryEntriesController } from "./diary-entries.controller.ts";
import { DiaryEntriesService } from "./diary-entries.service.ts";
import { StampsController } from "./stamps.controller.ts";
import { StampsService } from "./stamps.service.ts";

@Module({
  imports: [DatabaseModule, CatalogModule, ImagesModule],
  controllers: [StampsController, DiaryEntriesController],
  providers: [StampsService, DiaryEntriesService],
})
export class StampsModule {}
