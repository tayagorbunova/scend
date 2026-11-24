import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from "@nestjs/common";
import {
  folderSchema,
  moveStampSchema,
  stampSchema,
  writeFolderSchema,
  type Folder,
  type MoveStampRequest,
  type Stamp,
  type FolderSummaryList,
  type WriteFolderRequest,
} from "@scend/contracts";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/session-user.ts";
import { FoldersService } from "./folders.service.ts";

@Controller("folders")
export class FoldersController {
  constructor(private readonly folders: FoldersService) {}

  @Get()
  listFolders(@CurrentUser() user: SessionUser): Promise<FolderSummaryList> {
    return this.folders.listFolders(user.id);
  }

  @Get(":folderId")
  getFolder(
    @CurrentUser() user: SessionUser,
    @Param("folderId", { schema: folderSchema.shape.id }) folderId: Folder["id"],
  ): Promise<Folder> {
    return this.folders.getFolder(user.id, folderId);
  }

  @Post()
  createFolder(
    @CurrentUser() user: SessionUser,
    @Body({ schema: writeFolderSchema }) request: WriteFolderRequest,
  ): Promise<Folder> {
    return this.folders.createFolder(user.id, request);
  }

  @Put(":folderId")
  updateFolder(
    @CurrentUser() user: SessionUser,
    @Param("folderId", { schema: folderSchema.shape.id }) folderId: Folder["id"],
    @Body({ schema: writeFolderSchema }) request: WriteFolderRequest,
  ): Promise<Folder> {
    return this.folders.updateFolder(user.id, folderId, request);
  }

  @Put(":folderId/stamps/:stampId/position")
  @HttpCode(HttpStatus.NO_CONTENT)
  moveStamp(
    @CurrentUser() user: SessionUser,
    @Param("folderId", { schema: folderSchema.shape.id }) folderId: Folder["id"],
    @Param("stampId", { schema: stampSchema.shape.id }) stampId: Stamp["id"],
    @Body({ schema: moveStampSchema }) request: MoveStampRequest,
  ): Promise<void> {
    return this.folders.moveStamp(user.id, folderId, stampId, request);
  }

  @Delete(":folderId")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteFolder(
    @CurrentUser() user: SessionUser,
    @Param("folderId", { schema: folderSchema.shape.id }) folderId: Folder["id"],
  ): Promise<void> {
    return this.folders.deleteFolder(user.id, folderId);
  }
}
