import {
  Body,
  Controller,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  uploadPhotoSchema,
  type DiaryPhoto,
  type UploadedPhoto,
  type UploadPhotoRequest,
  type UploadedStampPicture,
} from "@scend/contracts";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/session-user.ts";
import { ImagesService } from "./images.service.ts";

type IncomingFile = {
  buffer: Buffer;
};

const UPLOAD_OPTIONS = { limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES, files: 1, fields: 0 } };

const PHOTO_UPLOAD_OPTIONS = { limits: { ...UPLOAD_OPTIONS.limits, fields: 1 } };

@Controller("images")
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  @Post("photos")
  @UseInterceptors(FileInterceptor("file", PHOTO_UPLOAD_OPTIONS))
  uploadPhoto(
    @CurrentUser() user: SessionUser,
    @UploadedFile(new ParseFilePipe()) file: IncomingFile,
    @Body({ schema: uploadPhotoSchema }) request: UploadPhotoRequest,
  ): Promise<UploadedPhoto> {
    return this.images.uploadPhoto(user.id, file.buffer, request);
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
