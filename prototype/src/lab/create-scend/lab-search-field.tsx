import { useEffect, useState } from "react";
import { ComboBox, Input, ListBox, ListBoxItem, Popover, Text, type Key } from "react-aria-components";
import type { ComboBoxOption } from "../../../../apps/web/src/ui/combo-box";
import { CheckIcon, SearchIcon } from "../../../../apps/web/src/ui/icons";
import { Spinner } from "../../../../apps/web/src/ui/spinner";
import { GlideArea } from "./glide-area";

const FAKE_SEARCH_MS = 350;

const ADD_OWN_MIN_LENGTH = 2;

type LabSearchFieldProps = {
  inputValue: string;
  items: ComboBoxOption[];
  selectedId: ComboBoxOption["id"] | null;
  onInputChange: (value: string) => void;
  onSelect: (id: ComboBoxOption["id"]) => void;
  onAddOwn: () => void;
};

function useFakeSearching(query: string) {
  const [isSearching, setSearching] = useState(false);

  useEffect(() => {
    if (!query) {
      return;
    }

    setSearching(true);
    const timer = setTimeout(() => setSearching(false), FAKE_SEARCH_MS);

    return () => clearTimeout(timer);
  }, [query]);

  return isSearching && query.length > 0;
}

function SuggestionList({ inputValue, items, onAddOwn }: Pick<LabSearchFieldProps, "inputValue" | "items" | "onAddOwn">) {
  return (
    <GlideArea>
      <ListBox className="sf__list" renderEmptyState={() => <span className="sf__empty">No fragrances match.</span>}>
        {items.map((option) => (
          <ListBoxItem key={option.id} id={option.id} textValue={option.label} className="sf__option">
            {({ isSelected }) => (
              <>
                <span className="sf__option-text">
                  <Text slot="label">{option.label}</Text>
                  {option.description && (
                    <Text slot="description" className="sf__option-description">
                      {option.description}
                    </Text>
                  )}
                </span>
                {isSelected && (
                  <span className="sf__check" aria-hidden="true">
                    <CheckIcon />
                  </span>
                )}
              </>
            )}
          </ListBoxItem>
        ))}
        {inputValue.length >= ADD_OWN_MIN_LENGTH && (
          <ListBoxItem textValue="Not in the list? Add it yourself" className="sf__option sf__action" onAction={onAddOwn}>
            Not in the list? Add it yourself
          </ListBoxItem>
        )}
      </ListBox>
    </GlideArea>
  );
}

export function LabSearchField({ inputValue, items, selectedId, onInputChange, onSelect, onAddOwn }: LabSearchFieldProps) {
  const isSearching = useFakeSearching(inputValue);

  function handleSelectionChange(key: Key | null) {
    if (key !== null) {
      onSelect(String(key));
    }
  }

  return (
    <ComboBox
      className="sf"
      aria-label="Fragrance"
      inputValue={inputValue}
      value={selectedId}
      allowsCustomValue
      allowsEmptyCollection
      menuTrigger="focus"
      defaultFilter={() => true}
      onInputChange={onInputChange}
      onChange={handleSelectionChange}
    >
      <span className="sf__control">
        <span className="sf__icon" aria-hidden="true" data-searching={isSearching || undefined}>
          <span className="sf__magnifier">
            <SearchIcon />
          </span>
          <span className="sf__spinner">
            <Spinner label="Searching" />
          </span>
        </span>
        <Input className="sf__input" placeholder="Search by brand or name" />
      </span>
      <Popover className="sf__popover" placement="bottom start" offset={6}>
        <SuggestionList inputValue={inputValue} items={items} onAddOwn={onAddOwn} />
      </Popover>
    </ComboBox>
  );
}
