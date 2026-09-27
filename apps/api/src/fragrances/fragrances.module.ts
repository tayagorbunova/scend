import { Module } from "@nestjs/common";
import { DatabaseModule } from "../db/database.module.ts";
import { FragrancesController } from "./fragrances.controller.ts";
import { FragrancesService } from "./fragrances.service.ts";

@Module({
  imports: [DatabaseModule],
  controllers: [FragrancesController],
  providers: [FragrancesService],
})
export class FragrancesModule {}
