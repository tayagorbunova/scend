import { useEffect, useRef, type Ref } from "react";
import { MIN_SEARCH_QUERY_LENGTH, type Fragrance } from "@scend/contracts";
import { ComboBox } from "@/ui/combo-box";
import { Message } from "@/ui/message";
import { CONCENTRATION_LABELS } from "../../constants";
import { useFragranceSearch } from "../../hooks";

const SEARCH_DELAY_MS = 250;
const TOO_SHORT_MESSAGE = `Type at least ${MIN_SEARCH_QUERY_LENGTH} characters.`;

type FragranceFieldProps = {
  inputRef?: Ref<HTMLInputElement>;
  query: string;
  chosenFragrance: Fragrance | null;
  errorMessage?: string;
  onQueryChange: (query: string) => void;
  onChoose: (fragrance: Fragrance) => void;
  onAddOwn: () => void;
};

function isSearchable(query: string) {
  return query.trim().length >= MIN_SEARCH_QUERY_LENGTH;
}

function describeFragrance(fragrance: Fragrance) {
  const parts = [fragrance.brand.name, CONCENTRATION_LABELS[fragrance.concentration]];

  if (fragrance.isPrivate) {
    parts.push("Added by you");
  }

  return parts.join(" · ");
}

export default function FragranceField({
  inputRef,
  query,
  chosenFragrance,
  errorMessage,
  onQueryChange,
  onChoose,
  onAddOwn,
}: FragranceFieldProps) {
  const { searchState, fragrances, search, clear } = useFragranceSearch();

  const searchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const options = fragrances.map((fragrance) => ({
    id: fragrance.id,
    label: fragrance.name,
    description: describeFragrance(fragrance),
  }));

  let addOwnAction;

  if (isSearchable(query)) {
    addOwnAction = { label: "Not in the list? Add it yourself", onAction: onAddOwn };
  }

  function handleInputChange(value: string) {
    onQueryChange(value);

    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }

    if (!isSearchable(value)) {
      clear();
      return;
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      searchTimeoutRef.current = null;
      void search(value);
    }, SEARCH_DELAY_MS);
  }

  function handleSelect(id: Fragrance["id"]) {
    const fragrance = fragrances.find((item) => item.id === id);

    if (fragrance) {
      onChoose(fragrance);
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
        options={options}
        emptyMessage={TOO_SHORT_MESSAGE}
        selectedKey={chosenFragrance?.id ?? null}
        action={addOwnAction}
        isLoading={searchState.status === "searching"}
        onInputChange={handleInputChange}
        onSelect={handleSelect}
      />
      {searchState.status === "error" && <Message kind="alert">{searchState.message}</Message>}
    </>
  );
}
