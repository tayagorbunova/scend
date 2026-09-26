import { Module } from "@nestjs/common";
import { DatabaseModule } from "../db/database.module.ts";
import { StorageModule } from "../storage/storage.module.ts";
import { ImagesController } from "./images.controller.ts";
import { ImagesService } from "./images.service.ts";

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [ImagesController],
  providers: [ImagesService],
})
export class ImagesModule {}
