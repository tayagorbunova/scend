import "server-only";

import type { Stamp } from "@scend/contracts";
import type { Metadata } from "next";
import { getStamp } from "./get-stamp";

export async function getStampMetadata(id: Stamp["id"]): Promise<Metadata> {
  const stamp = await getStamp(id);

  return { title: stamp.fragrance.name };
}
