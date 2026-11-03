import { Controller, ParseFilePipe, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  type DiaryPhoto,
  type UploadedPhoto,
  type UploadedStampPicture,
} from "@scend/contracts";
import { CurrentUser, type SessionUser } from "../auth/index.ts";
import { ImagesService } from "./images.service.ts";

type IncomingFile = {
  buffer: Buffer;
};

const UPLOAD_OPTIONS = { limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES, files: 1, fields: 0 } };

@Controller("images")
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  @Post("photos")
  @UseInterceptors(FileInterceptor("file", UPLOAD_OPTIONS))
  uploadPhoto(
    @CurrentUser() user: SessionUser,
    @UploadedFile(new ParseFilePipe()) file: IncomingFile,
  ): Promise<UploadedPhoto> {
    return this.images.uploadPhoto(user.id, file.buffer);
  }

  @Post("diary-photos")
  @UseInterceptors(FileInterceptor("file", UPLOAD_OPTIONS))
  uploadDiaryPhoto(
    @CurrentUser() user: SessionUser,
    @UploadedFile(new ParseFilePipe()) file: IncomingFile,
  ): Promise<DiaryPhoto> {
    return this.images.uploadDiaryPhoto(user.id, file.buffer);
  }

  @Post("stamp-pictures")
  @UseInterceptors(FileInterceptor("file", UPLOAD_OPTIONS))
  uploadStampPicture(
    @CurrentUser() user: SessionUser,
    @UploadedFile(new ParseFilePipe()) file: IncomingFile,
  ): Promise<UploadedStampPicture> {
    return this.images.uploadStampPicture(user.id, file.buffer);
  }
}
