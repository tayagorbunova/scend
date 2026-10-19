import { Body, Controller, Get, HttpStatus, Post, Query, Res } from "@nestjs/common";
import {
  addPerfumeSchema,
  perfumeSearchQuerySchema,
  type AddPerfumeRequest,
  type Perfume,
  type PerfumeList,
} from "@scend/contracts";
import type { ServerResponse } from "node:http";
import { CurrentUser, type SessionUser } from "../auth/index.ts";
import { CatalogService } from "./catalog.service.ts";

@Controller("perfumes")
export class PerfumesController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  async searchPerfumes(
    @CurrentUser() user: SessionUser,
    @Query("query", { schema: perfumeSearchQuerySchema }) query: string,
  ): Promise<PerfumeList> {
    return { items: await this.catalog.searchPerfumes(user.id, query) };
  }

  @Post()
  async addPerfume(
    @CurrentUser() user: SessionUser,
    @Body({ schema: addPerfumeSchema }) request: AddPerfumeRequest,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<Perfume> {
    const { outcome, perfume } = await this.catalog.addPerfume(user.id, request);

    if (outcome === "existing") {
      response.statusCode = HttpStatus.OK;
    }

    return perfume;
  }
}
