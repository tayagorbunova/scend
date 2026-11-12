"use client";

import type { StampList } from "@scend/contracts";
import { useSelectedLayoutSegment } from "next/navigation";
import { COLLECTION_ROUTE, DRAFTS_ROUTE } from "@/lib/routes";
import { DraftsEnvelope } from "../drafts-envelope/drafts-envelope";

const DRAFTS_SEGMENT = DRAFTS_ROUTE.slice(COLLECTION_ROUTE.length + 1);

type DraftsShelfProps = {
  drafts: StampList;
};

export function DraftsShelf({ drafts }: DraftsShelfProps) {
  const isOpen = useSelectedLayoutSegment() === DRAFTS_SEGMENT;

  if (drafts.total === 0) {
    return null;
  }

  return <DraftsEnvelope drafts={drafts.items} total={drafts.total} isOpen={isOpen} />;
}
