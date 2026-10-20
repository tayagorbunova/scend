import { Module } from "@nestjs/common";
import { BackgroundRemovalModule } from "../background-removal/index.ts";
import { DatabaseModule } from "../database/index.ts";
import { StorageModule } from "../storage/index.ts";
import { ImagesController } from "./images.controller.ts";
import { ImagesService } from "./images.service.ts";

@Module({
  imports: [DatabaseModule, StorageModule, BackgroundRemovalModule],
  controllers: [ImagesController],
  providers: [ImagesService],
  exports: [ImagesService],
})
export class ImagesModule {}
