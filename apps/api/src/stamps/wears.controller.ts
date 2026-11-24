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
  Query,
} from "@nestjs/common";
import {
  stampSchema,
  wearCursorSchema,
  wearSchema,
  writeWearSchema,
  type Stamp,
  type Wear,
  type WearPage,
  type WriteWearRequest,
} from "@scend/contracts";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/session-user.ts";
import { WearsService } from "./wears.service.ts";

@Controller()
export class WearsController {
  constructor(private readonly wears: WearsService) {}

  @Get("wears")
  listWears(
    @CurrentUser() user: SessionUser,
    @Query("cursor", { schema: wearCursorSchema.optional() }) cursor: string | undefined,
    @Query("stampId", { schema: stampSchema.shape.id.optional() }) stampId: Stamp["id"] | undefined,
  ): Promise<WearPage> {
    return this.wears.listWears(user.id, { cursor, stampId });
  }

  @Get("wears/:wearId")
  getWear(
    @CurrentUser() user: SessionUser,
    @Param("wearId", { schema: wearSchema.shape.id }) wearId: Wear["id"],
  ): Promise<Wear> {
    return this.wears.getWear(user.id, wearId);
  }

  @Post("wears")
  createWear(
    @CurrentUser() user: SessionUser,
    @Body({ schema: writeWearSchema }) request: WriteWearRequest,
  ): Promise<Wear> {
    return this.wears.createWear(user.id, request);
  }

  @Put("wears/:wearId")
  updateWear(
    @CurrentUser() user: SessionUser,
    @Param("wearId", { schema: wearSchema.shape.id }) wearId: Wear["id"],
    @Body({ schema: writeWearSchema }) request: WriteWearRequest,
  ): Promise<Wear> {
    return this.wears.updateWear(user.id, wearId, request);
  }

  @Delete("wears/:wearId")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteWear(
    @CurrentUser() user: SessionUser,
    @Param("wearId", { schema: wearSchema.shape.id }) wearId: Wear["id"],
  ): Promise<void> {
    return this.wears.deleteWear(user.id, wearId);
  }
}
