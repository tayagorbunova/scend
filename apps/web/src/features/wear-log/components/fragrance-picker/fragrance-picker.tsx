"use client";

import { WEAR_STAMPS_MAX, type Stamp } from "@scend/contracts";
import { useId, useState } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import { usePanelHref } from "@/lib/panel/use-panel";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { SearchField } from "@/ui/search-field";
import { SelectableTile } from "@/ui/selectable-tile";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { searchStamps } from "@/lib/search-stamps";
import styles from "./fragrance-picker.module.css";

type FragrancePickerProps = {
  stamps: Stamp[];
  recentStampIds: Stamp["id"][];
  selectedIds: Stamp["id"][];
  autoFocus?: boolean;
  onToggle: (stampId: Stamp["id"]) => void;
  onDone: () => void;
};

function describeResults(count: number) {
  if (count === 0) {
    return "No fragrances found";
  }

  if (count === 1) {
    return "1 fragrance found";
  }

  return `${count} fragrances found`;
}

export function FragrancePicker({
  stamps,
  recentStampIds,
  selectedIds,
  autoFocus = false,
  onToggle,
  onDone,
}: FragrancePickerProps) {
  const recentHeadingId = useId();
  const panelHref = usePanelHref();
  const [query, setQuery] = useState("");
  const trimmedQuery = query.trim();
  const isFull = selectedIds.length >= WEAR_STAMPS_MAX;
  const stampsById = new Map(stamps.map((stamp) => [stamp.id, stamp]));
  const recentStamps = recentStampIds.flatMap((id) => stampsById.get(id) ?? []);
  const doneButton = <Button onPress={onDone}>Done</Button>;
  let content;
  let announcement = "";

  function renderTiles(tiles: Stamp[]) {
    return (
      <ul className={styles.grid}>
        {tiles.map((stamp) => {
          const isSelected = selectedIds.includes(stamp.id);

          return (
            <li key={stamp.id}>
              <SelectableTile
                picture={<StampThumbnail stamp={stamp} />}
                title={stamp.fragrance.name}
                caption={stamp.fragrance.brand.name}
                tilt={getTiltDirection(stamp.id)}
                isSelected={isSelected}
                isDisabled={isFull && !isSelected}
                onChange={() => onToggle(stamp.id)}
              />
            </li>
          );
        })}
      </ul>
    );
  }

  if (stamps.length === 0) {
    return (
      <div className={styles.bar}>
        <div className={styles.notice}>
          <p className={styles.noticeTitle}>Your collection is empty.</p>
          <p className={styles.noticeText}>
            Make a stamp for a fragrance first, then log wearing it.
          </p>
          <ButtonLink href={panelHref({ kind: "new-stamp" })}>Create a Scend</ButtonLink>
        </div>
        {doneButton}
      </div>
    );
  }

  if (trimmedQuery) {
    const results = searchStamps(stamps, trimmedQuery);
    let found = renderTiles(results);

    if (results.length === 0) {
      found = (
        <p className={styles.empty}>No fragrances in your collection match “{trimmedQuery}”.</p>
      );
    }

    announcement = describeResults(results.length);
    content = (
      <section className={styles.section} aria-label="Search results">
        {found}
      </section>
    );
  } else if (recentStamps.length > 0) {
    content = (
      <section className={styles.section} aria-labelledby={recentHeadingId}>
        <h3 id={recentHeadingId} className={styles.title}>
          Recently worn
        </h3>
        {renderTiles(recentStamps)}
      </section>
    );
  }

  return (
    <div className={styles.picker}>
      <div className={styles.bar}>
        <div className={styles.search}>
          <SearchField
            label="Search your collection"
            placeholder="Search"
            value={query}
            autoFocus={autoFocus}
            onChange={setQuery}
          />
        </div>
        {doneButton}
      </div>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      {isFull && <p className={styles.limit}>You can layer up to {WEAR_STAMPS_MAX} fragrances.</p>}
      {content}
    </div>
  );
}
