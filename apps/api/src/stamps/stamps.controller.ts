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
  stampSchema,
  updateStampSchema,
  type CreateStampRequest,
  type Stamp,
  type StampList,
  type UpdateStampRequest,
} from "@scend/contracts";
import { CurrentUser, type SessionUser } from "../auth/index.ts";
import { StampsService } from "./stamps.service.ts";

@Controller("stamps")
export class StampsController {
  constructor(private readonly stamps: StampsService) {}

  @Get()
  async listStamps(@CurrentUser() user: SessionUser): Promise<StampList> {
    return { items: await this.stamps.listStamps(user.id) };
  }

  @Get(":id")
  getStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampSchema.shape.id }) id: Stamp["id"],
  ): Promise<Stamp> {
    return this.stamps.getStamp(user.id, id);
  }

  @Post()
  createStamp(
    @CurrentUser() user: SessionUser,
    @Body({ schema: createStampSchema }) request: CreateStampRequest,
  ): Promise<Stamp> {
    return this.stamps.createStamp(user.id, request);
  }

  @Patch(":id")
  updateStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampSchema.shape.id }) id: Stamp["id"],
    @Body({ schema: updateStampSchema }) changes: UpdateStampRequest,
  ): Promise<Stamp> {
    return this.stamps.updateStamp(user.id, id, changes);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampSchema.shape.id }) id: Stamp["id"],
  ): Promise<void> {
    return this.stamps.deleteStamp(user.id, id);
  }
}
