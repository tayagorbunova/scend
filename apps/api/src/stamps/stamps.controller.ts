import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  createStampSchema,
  type CreateStampRequest,
  type Stamp,
  type StampList,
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

  @Post()
  createStamp(
    @CurrentUser() user: SessionUser,
    @Body({ schema: createStampSchema }) request: CreateStampRequest,
  ): Promise<Stamp> {
    return this.stamps.createStamp(user.id, request);
  }
}
