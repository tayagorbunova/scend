import { Controller, ParseFilePipe, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  type UploadedPhoto,
  type UploadedStampPicture,
} from "@scend/contracts";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/auth.types.ts";
import { ImagesService } from "./images.service.ts";

type IncomingFile = {
  buffer: Buffer;
};

const UPLOAD_OPTIONS = { limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES } };

@Controller("images")
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post("photos")
  @UseInterceptors(FileInterceptor("file", UPLOAD_OPTIONS))
  uploadPhoto(
    @CurrentUser() user: SessionUser,
    @UploadedFile(new ParseFilePipe()) file: IncomingFile,
  ): Promise<UploadedPhoto> {
    return this.imagesService.uploadPhoto(user.id, file.buffer);
  }

  @Post("stamp-pictures")
  @UseInterceptors(FileInterceptor("file", UPLOAD_OPTIONS))
  uploadStampPicture(
    @CurrentUser() user: SessionUser,
    @UploadedFile(new ParseFilePipe()) file: IncomingFile,
  ): Promise<UploadedStampPicture> {
    return this.imagesService.uploadStampPicture(user.id, file.buffer);
  }
}
