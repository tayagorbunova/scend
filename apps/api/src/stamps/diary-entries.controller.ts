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
  diaryEntrySchema,
  stampSchema,
  writeDiaryEntrySchema,
  type DiaryEntry,
  type DiaryEntryList,
  type Stamp,
  type WriteDiaryEntryRequest,
} from "@scend/contracts";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/session-user.ts";
import { DiaryEntriesService } from "./diary-entries.service.ts";

@Controller("stamps/:stampId/diary-entries")
export class DiaryEntriesController {
  constructor(private readonly diaryEntries: DiaryEntriesService) {}

  @Get()
  async listEntries(
    @CurrentUser() user: SessionUser,
    @Param("stampId", { schema: stampSchema.shape.id }) stampId: Stamp["id"],
  ): Promise<DiaryEntryList> {
    return { items: await this.diaryEntries.listEntries(user.id, stampId) };
  }

  @Post()
  createEntry(
    @CurrentUser() user: SessionUser,
    @Param("stampId", { schema: stampSchema.shape.id }) stampId: Stamp["id"],
    @Body({ schema: writeDiaryEntrySchema }) request: WriteDiaryEntryRequest,
  ): Promise<DiaryEntry> {
    return this.diaryEntries.createEntry(user.id, stampId, request);
  }

  @Put(":entryId")
  updateEntry(
    @CurrentUser() user: SessionUser,
    @Param("stampId", { schema: stampSchema.shape.id }) stampId: Stamp["id"],
    @Param("entryId", { schema: diaryEntrySchema.shape.id }) entryId: DiaryEntry["id"],
    @Body({ schema: writeDiaryEntrySchema }) request: WriteDiaryEntryRequest,
  ): Promise<DiaryEntry> {
    return this.diaryEntries.updateEntry(user.id, stampId, entryId, request);
  }

  @Delete(":entryId")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteEntry(
    @CurrentUser() user: SessionUser,
    @Param("stampId", { schema: stampSchema.shape.id }) stampId: Stamp["id"],
    @Param("entryId", { schema: diaryEntrySchema.shape.id }) entryId: DiaryEntry["id"],
  ): Promise<void> {
    return this.diaryEntries.deleteEntry(user.id, stampId, entryId);
  }
}
