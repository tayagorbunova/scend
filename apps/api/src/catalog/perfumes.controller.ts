import { Controller, Get, Query } from "@nestjs/common";
import { perfumeSearchQuerySchema, type PerfumeList } from "@scend/contracts";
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
}
