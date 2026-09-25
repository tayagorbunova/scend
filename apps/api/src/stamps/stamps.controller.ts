import { Controller, Get, Param } from "@nestjs/common";
import { stampIdSchema, type Stamp, type StampList } from "@scend/contracts";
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
}
