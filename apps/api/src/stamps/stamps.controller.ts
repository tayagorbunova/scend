import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import {
  createStampSchema,
  stampIdSchema,
  updateStampSchema,
  type CreateStampRequest,
  type Stamp,
  type StampList,
  type UpdateStampRequest,
} from "@scend/contracts";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/auth.types.ts";
import { StampsService } from "./stamps.service.ts";

@Controller("stamps")
export class StampsController {
  constructor(private readonly stampsService: StampsService) {}

  @Get()
  async listStamps(@CurrentUser() user: SessionUser): Promise<StampList> {
    return { items: await this.stampsService.listStamps(user.id) };
  }

  @Get(":id")
  getStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampIdSchema }) id: Stamp["id"],
  ): Promise<Stamp> {
    return this.stampsService.getStamp(user.id, id);
  }

  @Post()
  createStamp(
    @CurrentUser() user: SessionUser,
    @Body({ schema: createStampSchema }) stamp: CreateStampRequest,
  ): Promise<Stamp> {
    return this.stampsService.createStamp(user.id, stamp);
  }

  @Patch(":id")
  updateStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampIdSchema }) id: Stamp["id"],
    @Body({ schema: updateStampSchema }) changes: UpdateStampRequest,
  ): Promise<Stamp> {
    return this.stampsService.updateStamp(user.id, id, changes);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampIdSchema }) id: Stamp["id"],
  ): Promise<void> {
    return this.stampsService.deleteStamp(user.id, id);
  }
}
