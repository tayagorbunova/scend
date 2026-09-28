"use client";

import { useContext } from "react";
import type { Stamp } from "@scend/contracts";
import { StampsContext } from "./stamps-context";

export function useStamp(id: Stamp["id"]) {
  const stamps = useContext(StampsContext);

  return stamps.find((stamp) => stamp.id === id);
}
