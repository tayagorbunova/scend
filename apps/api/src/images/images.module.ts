import { Module } from "@nestjs/common";
import { BackgroundRemovalModule } from "../background-removal/background-removal.module.ts";
import { DatabaseModule } from "../db/database.module.ts";
import { StorageModule } from "../storage/storage.module.ts";
import { ImagesController } from "./images.controller.ts";
import { ImagesService } from "./images.service.ts";

@Module({
  imports: [DatabaseModule, StorageModule, BackgroundRemovalModule],
  controllers: [ImagesController],
  providers: [ImagesService],
})
export class ImagesModule {}
