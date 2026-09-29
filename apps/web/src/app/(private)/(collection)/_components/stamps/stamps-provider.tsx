"use client";

import type { PropsWithChildren } from "react";
import type { Stamp } from "@scend/contracts";
import { StampsContext } from "./stamps-context";

type StampsProviderProps = PropsWithChildren<{
  stamps: Stamp[];
}>;

export default function StampsProvider({ stamps, children }: StampsProviderProps) {
  return <StampsContext value={stamps}>{children}</StampsContext>;
}
