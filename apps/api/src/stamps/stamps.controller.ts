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
  Put,
  Query,
  Res,
} from "@nestjs/common";
import {
  addFragranceSchema,
  createStampSchema,
  fragranceSearchQuerySchema,
  moveStampSchema,
  stampListLimitSchema,
  stampSchema,
  stampStatusSchema,
  updateStampSchema,
  type AddFragranceRequest,
  type AddFragranceResult,
  type CreateStampRequest,
  type FragranceSearchResultList,
  type MoveStampRequest,
  type Stamp,
  type StampList,
  type StampStatus,
  type UpdateStampRequest,
} from "@scend/contracts";
import type { ServerResponse } from "node:http";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/session-user.ts";
import { StampsService } from "./stamps.service.ts";

@Controller("stamps")
export class StampsController {
  constructor(private readonly stamps: StampsService) {}

  @Get()
  listStamps(
    @CurrentUser() user: SessionUser,
    @Query("status", { schema: stampStatusSchema }) status: StampStatus,
    @Query("limit", { schema: stampListLimitSchema.optional() }) limit: number | undefined,
  ): Promise<StampList> {
    return this.stamps.listStamps(user.id, status, limit);
  }

  @Get("fragrance-search")
  async searchFragrances(
    @CurrentUser() user: SessionUser,
    @Query("query", { schema: fragranceSearchQuerySchema }) query: string,
  ): Promise<FragranceSearchResultList> {
    return { items: await this.stamps.searchFragrances(user.id, query) };
  }

  @Post("fragrances")
  async addFragrance(
    @CurrentUser() user: SessionUser,
    @Body({ schema: addFragranceSchema }) request: AddFragranceRequest,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<AddFragranceResult> {
    const result = await this.stamps.addFragrance(user.id, request);

    if (result.outcome === "existing") {
      response.statusCode = HttpStatus.OK;
    }

    return result;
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

  @Put(":id/position")
  @HttpCode(HttpStatus.NO_CONTENT)
  moveStamp(
    @CurrentUser() user: SessionUser,
    @Param("id", { schema: stampSchema.shape.id }) id: Stamp["id"],
    @Body({ schema: moveStampSchema }) request: MoveStampRequest,
  ): Promise<void> {
    return this.stamps.moveStamp(user.id, id, request);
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
