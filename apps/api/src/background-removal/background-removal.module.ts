import { Module } from "@nestjs/common";
import { BackgroundRemover } from "./background-remover.ts";

@Module({
  providers: [BackgroundRemover],
  exports: [BackgroundRemover],
})
export class BackgroundRemovalModule {}
