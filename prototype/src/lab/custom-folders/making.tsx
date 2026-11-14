import type { Stamp } from "@scend/contracts";
import type { CSSProperties } from "react";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { getSlotStyle } from "@/features/collection/stamp-grid";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import gridStyles from "@/features/collection/stamp-grid.module.css";
import tiltStyles from "@/features/collection/stamp-tilt.module.css";
import { SearchField } from "@/ui/search-field";
import { EnvelopeFrame } from "../drafts-folder/versions";
import type { Values } from "../types";
import "./making.css";

export const NEW_FOLDER_COLOUR = "#ffffff";

export type Making = {
  // The folder being edited, or null when making a new one.
  editing: string | null;
  name: string;
  colour: string;
  picked: Stamp["id"][];
  query: string;
};

// Only a guard against pasted essays: high enough that nobody meets it, since labels shorten long names anyway.
export const NAME_MAX_LENGTH = 100;

const LOCALE = "en-GB";

// Same matching as the wear log's search: accents and punctuation ignored, every word must match.
function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .toLocaleLowerCase(LOCALE);
}

export function matchesQuery(stamp: Stamp, query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const text = fold(`${stamp.fragrance.brand.name} ${stamp.fragrance.name}`);

  return words.every((word) => text.includes(word));
}

export function getMakingStyle(values: Values) {
  return {
    "--mk-pale": values.pale,
  } as CSSProperties;
}

type MakingTileProps = {
  making: Making;
  pickedStamps: Stamp[];
  envelopeStyle: CSSProperties;
  tint: string | undefined;
};

// The folder's envelope, filling with the picks; its label follows the name in the header.
export function MakingTile({ making, pickedStamps, envelopeStyle, tint }: MakingTileProps) {
  const name = making.name.trim() || (making.editing ? "Untitled" : "New folder");

  return (
    <div className="mk-tile cf-new" data-new={making.editing === null || undefined}>
      {/* The real envelope from the start, empty until stamps are picked, so its colour shows straight away. */}
      <span
        className="ge mk-envelope"
        style={{ ...envelopeStyle, "--ge-vt-name": "envelope-making", "--ge-tint": tint } as CSSProperties}
      >
        <EnvelopeFrame stamps={pickedStamps} />
      </span>
      <span className="cf-label">
        <span className="cf-name">{name}</span>
        <span className="mk-count">{pickedStamps.length}</span>
      </span>
    </div>
  );
}

type SearchProps = {
  query: string;
  onQuery: (query: string) => void;
};

export function MakingSearch({ query, onQuery }: SearchProps) {
  return (
    <div className="mk-intro">
      <SearchField label="Search your collection" placeholder="Search" value={query} onChange={onQuery} />
      <p className="mk-hint">Pick the stamps for this folder.</p>
    </div>
  );
}

type PickGridProps = {
  stamps: Stamp[];
  picked: Stamp["id"][];
  query: string;
  onToggle: (id: Stamp["id"]) => void;
};

export function PickGrid({ stamps, picked, query, onToggle }: PickGridProps) {
  if (stamps.length === 0) {
    return <p className="mk-no-match">No stamps match “{query.trim()}”.</p>;
  }

  return (
    <ul className={`${gridStyles.grid} mk-grid`}>
      {stamps.map((stamp, index) => {
        const isPicked = picked.includes(stamp.id);

        return (
          <li key={stamp.id} className={gridStyles.item} data-slot style={getSlotStyle(index)}>
            <button
              type="button"
              className={`${gridStyles.link} ${tiltStyles.tilt} mk-stamp`}
              data-tilt={getTiltDirection(stamp.id)}
              aria-pressed={isPicked}
              onClick={() => onToggle(stamp.id)}
            >
              <StampThumbnail stamp={stamp} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
