import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { Stamp } from "@scend/contracts";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { EDITOR_ROUTE } from "@/lib/routes";
import { ButtonLink } from "@/ui/button-link";
import { CheckIcon, CloseIcon } from "@/ui/icons";
import type { DraftState } from "./draft";

const PILE_VISIBLE = 6;

function searchText(stamp: Stamp) {
  return `${stamp.fragrance.brand.name} ${stamp.fragrance.name}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function matches(stamp: Stamp, query: string) {
  const text = searchText(stamp);
  const words = query.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/\s+/).filter(Boolean);

  return words.every((word) => text.includes(word));
}

function byBrand(a: Stamp, b: Stamp) {
  return (
    a.fragrance.brand.name.localeCompare(b.fragrance.brand.name, "en") ||
    a.fragrance.name.localeCompare(b.fragrance.name, "en")
  );
}

type StampTileProps = {
  stamp: Stamp;
  isSelected: boolean;
  onToggle: () => void;
};

export function StampTile({ stamp, isSelected, onToggle }: StampTileProps) {
  return (
    <button
      type="button"
      className="wf-tile"
      aria-pressed={isSelected}
      data-tilt={getTiltDirection(stamp.id)}
      onClick={onToggle}
    >
      <span className="wf-tile__thumb">
        <StampThumbnail stamp={stamp} />
        {isSelected && (
          <span className="wf-tile__check" aria-hidden="true">
            <CheckIcon />
          </span>
        )}
      </span>
      <span className="wf-tile__name">{stamp.fragrance.name}</span>
      <span className="wf-tile__brand">{stamp.fragrance.brand.name}</span>
    </button>
  );
}

type PickedPileProps = {
  stampIds: string[];
  byId: Map<string, Stamp>;
  onRemove: (id: string) => void;
};

export function PickedPile({ stampIds, byId, onRemove }: PickedPileProps) {
  const visible = stampIds.slice(0, PILE_VISIBLE);
  const hidden = stampIds.length - visible.length;

  if (stampIds.length === 0) {
    return null;
  }

  return (
    <div className="wf-pile">
      <ul className="wf-pile__stamps">
        {visible.map((id, index) => {
          const stamp = byId.get(id);

          return stamp ? (
            <li key={id} className="wf-pile__item" style={{ "--wf-index": index } as CSSProperties}>
              <button
                type="button"
                className="wf-pile__stamp"
                data-tilt={index % 2 === 0 ? "left" : "right"}
                aria-label={`Remove ${stamp.fragrance.name}`}
                onClick={() => onRemove(id)}
              >
                <StampThumbnail stamp={stamp} />
                <span className="wf-pile__remove" aria-hidden="true">
                  <CloseIcon />
                </span>
              </button>
            </li>
          ) : null;
        })}
        {hidden > 0 && <li className="wf-pile__more">+{hidden}</li>}
      </ul>
      <p className="wf-pile__names">
        {stampIds.length > 1 && <span className="wf-pile__layering">Layering · </span>}
        {stampIds.map((id) => byId.get(id)?.fragrance.name).join(", ")}
      </p>
    </div>
  );
}

type FragrancePickerProps = {
  collection: Stamp[];
  recentIds: string[];
  state: DraftState;
  initialQuery?: string;
  isSearchFocused?: boolean;
  showPile?: boolean;
  searchAction?: ReactNode;
};

// Recently worn covers most logs and search finds the rest, so the whole collection isn't listed.
export function FragrancePicker({ collection, recentIds, state, initialQuery = "", isSearchFocused = false, showPile = true, searchAction }: FragrancePickerProps) {
  const searchId = useId();
  const [query, setQuery] = useState(initialQuery);
  const byId = useMemo(() => new Map(collection.map((stamp) => [stamp.id, stamp])), [collection]);
  const sorted = useMemo(() => [...collection].sort(byBrand), [collection]);
  const results = query.trim() ? sorted.filter((stamp) => matches(stamp, query)) : [];
  const selected = state.draft.stampIds;

  function tile(stamp: Stamp) {
    return (
      <li key={stamp.id}>
        <StampTile
          stamp={stamp}
          isSelected={selected.includes(stamp.id)}
          onToggle={() => state.toggleStamp(stamp.id)}
        />
      </li>
    );
  }

  // A wear needs a stamp, so with an empty collection the picker points to making one.
  if (collection.length === 0) {
    return (
      <div className="wf-picker">
        <div className="wf-picker__bar">
          <div className="wf-notice">
            <p className="wf-notice__title">Your collection is empty.</p>
            <p className="wf-notice__text">Make a stamp for a fragrance first, then log wearing it.</p>
            <ButtonLink href={EDITOR_ROUTE}>Create a Scend</ButtonLink>
          </div>
          {searchAction}
        </div>
      </div>
    );
  }

  return (
    <div className="wf-picker">
      {showPile && <PickedPile stampIds={selected} byId={byId} onRemove={state.toggleStamp} />}
      <div className="wf-picker__bar">
      <div className="wf-search">
        <label htmlFor={searchId} className="wf-visually-hidden">
          Search your collection
        </label>
        <svg className="wf-search__icon" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="m13 13 3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          id={searchId}
          className="wf-search__input"
          type="search"
          autoFocus={isSearchFocused}
          placeholder={`Search ${collection.length} fragrances`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {searchAction}
      </div>
      {query.trim() ? (
        <section className="wf-picker__section" aria-label="Search results">
          {results.length > 0 ? (
            <ul className="wf-grid">{results.map(tile)}</ul>
          ) : (
            <p className="wf-picker__empty">No fragrances in your collection match “{query.trim()}”.</p>
          )}
        </section>
      ) : (
        recentIds.length > 0 && (
          <section className="wf-picker__section">
            <h3 className="wf-picker__title">Recently worn</h3>
            <ul className="wf-grid">
              {recentIds.map((id) => byId.get(id)).filter((stamp) => stamp !== undefined).map(tile)}
            </ul>
          </section>
        )
      )}
    </div>
  );
}
