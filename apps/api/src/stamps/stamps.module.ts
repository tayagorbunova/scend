import { Module } from "@nestjs/common";
import { DatabaseModule } from "../db/database.module.ts";
import { StorageModule } from "../storage/storage.module.ts";
import { StampsController } from "./stamps.controller.ts";
import { StampsService } from "./stamps.service.ts";

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [StampsController],
  providers: [StampsService],
})
export class StampsModule {}
