import type { Fragrance, FragranceSearchResult, StampStatus } from "@scend/contracts";
import { SEARCH_QUERY_LENGTH } from "@scend/contracts";
import type { Ref } from "react";
import { ComboBox, type ComboBoxBadge, type ComboBoxOption } from "@/ui/combo-box";
import { Message } from "@/ui/message";
import { CONCENTRATION_LABELS } from "../../../constants/concentration-labels";
import { isSearchable, useFragranceSearch } from "./use-fragrance-search";

const TOO_SHORT_MESSAGE = `Type at least ${SEARCH_QUERY_LENGTH.min} characters.`;

const STAMP_BADGES: Record<StampStatus, ComboBoxBadge> = {
  saved: { label: "In your collection", tone: "accent" },
  draft: { label: "Draft in progress", tone: "warning" },
};

const ADDED_BY_YOU_BADGE: ComboBoxBadge = {
  label: "Added by you",
  tone: "neutral",
};

type FragranceFieldProps = {
  inputRef: Ref<HTMLInputElement>;
  query: string;
  chosenFragrance: Fragrance | null;
  errorMessage?: string;
  onQueryChange: (query: string) => void;
  onChoose: (result: FragranceSearchResult) => void;
  onAddOwn: () => void;
};

function getBadge({ fragrance, stamp }: FragranceSearchResult) {
  if (stamp) {
    return STAMP_BADGES[stamp.status];
  }

  if (fragrance.isPrivate) {
    return ADDED_BY_YOU_BADGE;
  }

  return undefined;
}

function toOption(result: FragranceSearchResult): ComboBoxOption {
  const { fragrance } = result;

  return {
    id: fragrance.id,
    label: fragrance.name,
    description: `${fragrance.brand.name} · ${CONCENTRATION_LABELS[fragrance.concentration]}`,
    badge: getBadge(result),
  };
}

export function FragranceField({
  inputRef,
  query,
  chosenFragrance,
  errorMessage,
  onQueryChange,
  onChoose,
  onAddOwn,
}: FragranceFieldProps) {
  const search = useFragranceSearch(query, { isPaused: chosenFragrance !== null });
  const items = search.results.map(toOption);
  const isChoiceListed =
    chosenFragrance === null || items.some((item) => item.id === chosenFragrance.id);
  const menuTrigger = items.length > 0 && isChoiceListed ? "focus" : "input";
  let addOwnAction;

  if (isSearchable(query)) {
    addOwnAction = { label: "Not in the list? Add it yourself", onAction: onAddOwn };
  }

  function handleSelect(id: Fragrance["id"]) {
    const result = search.results.find((item) => item.fragrance.id === id);

    if (result) {
      onChoose(result);
    }
  }

  return (
    <>
      <ComboBox
        label="Fragrance"
        isLabelHidden
        placeholder="Search by brand or name"
        variant="filled"
        errorMessage={errorMessage}
        inputRef={inputRef}
        inputValue={query}
        items={items}
        emptyMessage={TOO_SHORT_MESSAGE}
        selectedId={chosenFragrance?.id ?? null}
        action={addOwnAction}
        isLoading={search.isSearching}
        menuTrigger={menuTrigger}
        onInputChange={onQueryChange}
        onSelect={handleSelect}
      />
      {search.errorMessage && <Message kind="alert">{search.errorMessage}</Message>}
    </>
  );
}
