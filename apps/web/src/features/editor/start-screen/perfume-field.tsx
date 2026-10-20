import type { Perfume } from "@scend/contracts";
import { SEARCH_QUERY_LENGTH } from "@scend/contracts";
import type { Ref } from "react";
import { ComboBox, type ComboBoxOption } from "@/ui/combo-box";
import { Message } from "@/ui/message";
import { CONCENTRATION_LABELS } from "../constants/concentration-labels";
import { isSearchable, usePerfumeSearch } from "./use-perfume-search";

const TOO_SHORT_MESSAGE = `Type at least ${SEARCH_QUERY_LENGTH.min} characters.`;

type PerfumeFieldProps = {
  inputRef: Ref<HTMLInputElement>;
  query: string;
  chosenPerfume: Perfume | null;
  errorMessage?: string;
  onQueryChange: (query: string) => void;
  onChoose: (perfume: Perfume) => void;
  onAddOwn: () => void;
};

function describePerfume(perfume: Perfume) {
  const parts = [perfume.brand.name, CONCENTRATION_LABELS[perfume.concentration]];

  if (perfume.isPrivate) {
    parts.push("Added by you");
  }

  return parts.join(" · ");
}

function toOption(perfume: Perfume): ComboBoxOption {
  return { id: perfume.id, label: perfume.name, description: describePerfume(perfume) };
}

export function PerfumeField({
  inputRef,
  query,
  chosenPerfume,
  errorMessage,
  onQueryChange,
  onChoose,
  onAddOwn,
}: PerfumeFieldProps) {
  const search = usePerfumeSearch(query);
  let addOwnAction;

  if (isSearchable(query)) {
    addOwnAction = { label: "Not in the list? Add it yourself", onAction: onAddOwn };
  }

  function handleSelect(id: Perfume["id"]) {
    const perfume = search.perfumes.find((item) => item.id === id);

    if (perfume) {
      onChoose(perfume);
    }
  }

  return (
    <>
      <ComboBox
        label="Perfume"
        isLabelHidden
        placeholder="Search by brand or name"
        variant="filled"
        errorMessage={errorMessage}
        inputRef={inputRef}
        inputValue={query}
        options={search.perfumes.map(toOption)}
        emptyMessage={TOO_SHORT_MESSAGE}
        selectedId={chosenPerfume?.id ?? null}
        action={addOwnAction}
        isLoading={search.isSearching}
        onInputChange={onQueryChange}
        onSelect={handleSelect}
      />
      {search.errorMessage && <Message kind="alert">{search.errorMessage}</Message>}
    </>
  );
}
