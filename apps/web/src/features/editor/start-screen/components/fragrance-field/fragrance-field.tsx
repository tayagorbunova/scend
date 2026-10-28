import type { Fragrance } from "@scend/contracts";
import { SEARCH_QUERY_LENGTH } from "@scend/contracts";
import type { Ref } from "react";
import { ComboBox, type ComboBoxOption } from "@/ui/combo-box";
import { Message } from "@/ui/message";
import { CONCENTRATION_LABELS } from "../../../constants/concentration-labels";
import { isSearchable, useFragranceSearch } from "./use-fragrance-search";

const TOO_SHORT_MESSAGE = `Type at least ${SEARCH_QUERY_LENGTH.min} characters.`;

type FragranceFieldProps = {
  inputRef: Ref<HTMLInputElement>;
  query: string;
  chosenFragrance: Fragrance | null;
  errorMessage?: string;
  onQueryChange: (query: string) => void;
  onChoose: (fragrance: Fragrance) => void;
  onAddOwn: () => void;
};

function describeFragrance(fragrance: Fragrance) {
  const parts = [fragrance.brand.name, CONCENTRATION_LABELS[fragrance.concentration]];

  if (fragrance.isPrivate) {
    parts.push("Added by you");
  }

  return parts.join(" · ");
}

function toOption(fragrance: Fragrance): ComboBoxOption {
  return { id: fragrance.id, label: fragrance.name, description: describeFragrance(fragrance) };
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
  const search = useFragranceSearch(query);
  let addOwnAction;

  if (isSearchable(query)) {
    addOwnAction = { label: "Not in the list? Add it yourself", onAction: onAddOwn };
  }

  function handleSelect(id: Fragrance["id"]) {
    const fragrance = search.fragrances.find((item) => item.id === id);

    if (fragrance) {
      onChoose(fragrance);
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
        items={search.fragrances.map(toOption)}
        emptyMessage={TOO_SHORT_MESSAGE}
        selectedId={chosenFragrance?.id ?? null}
        action={addOwnAction}
        isLoading={search.isSearching}
        onInputChange={onQueryChange}
        onSelect={handleSelect}
      />
      {search.errorMessage && <Message kind="alert">{search.errorMessage}</Message>}
    </>
  );
}
