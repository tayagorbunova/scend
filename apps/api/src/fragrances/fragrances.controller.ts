import { Body, Controller, Get, HttpStatus, Post, Query, Res } from "@nestjs/common";
import {
  addPrivateFragranceSchema,
  fragranceSearchQuerySchema,
  type AddPrivateFragranceRequest,
  type Fragrance,
  type FragranceList,
} from "@scend/contracts";
import type { Response } from "express";
import { CurrentUser } from "../auth/current-user.decorator.ts";
import type { SessionUser } from "../auth/auth.types.ts";
import { FragrancesService } from "./fragrances.service.ts";

@Controller("fragrances")
export class FragrancesController {
  constructor(private readonly fragrancesService: FragrancesService) {}

  @Get()
  async searchFragrances(
    @CurrentUser() user: SessionUser,
    @Query("query", { schema: fragranceSearchQuerySchema }) query: string,
  ): Promise<FragranceList> {
    return { items: await this.fragrancesService.searchFragrances(user.id, query) };
  }

  @Post()
  async addPrivateFragrance(
    @CurrentUser() user: SessionUser,
    @Body({ schema: addPrivateFragranceSchema }) fragrance: AddPrivateFragranceRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Fragrance> {
    const result = await this.fragrancesService.addPrivateFragrance(user.id, fragrance);

    if (result.outcome === "existing") {
      response.status(HttpStatus.OK);
    }

    return result.fragrance;
  }
}
