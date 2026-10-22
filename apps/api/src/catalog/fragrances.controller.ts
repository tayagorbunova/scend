import { Body, Controller, Get, HttpStatus, Post, Query, Res } from "@nestjs/common";
import {
  addFragranceSchema,
  fragranceSearchQuerySchema,
  type AddFragranceRequest,
  type Fragrance,
  type FragranceList,
} from "@scend/contracts";
import type { ServerResponse } from "node:http";
import { CurrentUser, type SessionUser } from "../auth/index.ts";
import { CatalogService } from "./catalog.service.ts";

@Controller("fragrances")
export class FragrancesController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  async searchFragrances(
    @CurrentUser() user: SessionUser,
    @Query("query", { schema: fragranceSearchQuerySchema }) query: string,
  ): Promise<FragranceList> {
    return { items: await this.catalog.searchFragrances(user.id, query) };
  }

  @Post()
  async addFragrance(
    @CurrentUser() user: SessionUser,
    @Body({ schema: addFragranceSchema }) request: AddFragranceRequest,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<Fragrance> {
    const { outcome, fragrance } = await this.catalog.addFragrance(user.id, request);

    if (outcome === "existing") {
      response.statusCode = HttpStatus.OK;
    }

    return fragrance;
  }
}
