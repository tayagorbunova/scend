import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import type { ReactNode } from "react";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { getSlotStyle } from "@/features/collection/stamp-grid";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import gridStyles from "@/features/collection/stamp-grid.module.css";
import tiltStyles from "@/features/collection/stamp-tilt.module.css";
import { EDITOR_ROUTE } from "@/lib/routes";
import type { Values } from "../types";
import type { Preview } from "./scenarios";

export type VersionProps = {
  drafts: Stamp[];
  savedGrid: ReactNode;
  values: Values;
  isOpen: boolean;
  onToggle: () => void;
  preview?: Preview;
};

function DraftLink({ stamp }: { stamp: Stamp }) {
  return (
    <Link
      href={`${EDITOR_ROUTE}/${stamp.id}`}
      className={`${gridStyles.link} ${tiltStyles.tilt}`}
      data-tilt={getTiltDirection(stamp.id)}
    >
      <StampThumbnail stamp={stamp} />
    </Link>
  );
}

export function DraftGrid({ drafts }: { drafts: Stamp[] }) {
  return (
    <ul className={gridStyles.grid}>
      {drafts.map((stamp, index) => (
        <li key={stamp.id} className={gridStyles.item} data-slot style={getSlotStyle(index)}>
          <DraftLink stamp={stamp} />
        </li>
      ))}
    </ul>
  );
}
