import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ComboBox, Input, ListBox, ListBoxItem, Popover, Text, type Key } from "react-aria-components";
import type { ComboBoxOption } from "../../../../apps/web/src/ui/combo-box";
import { CheckIcon, SearchIcon } from "../../../../apps/web/src/ui/icons";
import { Spinner } from "../../../../apps/web/src/ui/spinner";

const FAKE_SEARCH_MS = 350;

const ADD_OWN_MIN_LENGTH = 2;

type LabSearchFieldProps = {
  listLook: string;
  inputValue: string;
  items: ComboBoxOption[];
  selectedId: ComboBoxOption["id"] | null;
  onInputChange: (value: string) => void;
  onSelect: (id: ComboBoxOption["id"]) => void;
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

type Glide = { top: number; height: number; isInstant: boolean };

// Follows the highlighted row so one background can glide between rows instead of each row lighting up on its own.
function useGlide(areaRef: RefObject<HTMLDivElement | null>) {
  const [glide, setGlide] = useState<Glide | null>(null);

  useLayoutEffect(() => {
    const area = areaRef.current;

    if (!area) {
      return;
    }

    function update() {
      const target = area?.querySelector<HTMLElement>("[data-focused]") ?? area?.querySelector<HTMLElement>("[data-hovered]");

      setGlide((previous) =>
        target ? { top: target.offsetTop, height: target.offsetHeight, isInstant: previous === null } : null,
      );
    }

    update();
    const observer = new MutationObserver(update);
    observer.observe(area, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-focused", "data-hovered"] });

    return () => observer.disconnect();
  }, [areaRef]);

  return glide;
}

function SuggestionList({ listLook, inputValue, items }: Pick<LabSearchFieldProps, "listLook" | "inputValue" | "items">) {
  const areaRef = useRef<HTMLDivElement>(null);
  const glide = useGlide(areaRef);

  return (
    <div ref={areaRef} className="sf__area">
      {glide && (
        <span
          className="sf__glide"
          data-instant={glide.isInstant || undefined}
          style={{ height: glide.height, transform: `translateY(${glide.top}px)` }}
          aria-hidden="true"
        />
      )}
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
                {listLook === "ruled" && (
                  <span className="sf__arrow" aria-hidden="true">
                    →
                  </span>
                )}
              </>
            )}
          </ListBoxItem>
        ))}
        {inputValue.length >= ADD_OWN_MIN_LENGTH && (
          <ListBoxItem textValue="Not in the list? Add it yourself" className="sf__option sf__action">
            Not in the list? Add it yourself
          </ListBoxItem>
        )}
      </ListBox>
    </div>
  );
}

export function LabSearchField({ listLook, inputValue, items, selectedId, onInputChange, onSelect }: LabSearchFieldProps) {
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
      <Popover className={`sf__popover sf__popover--${listLook}`} placement="bottom start" offset={2}>
        <SuggestionList listLook={listLook} inputValue={inputValue} items={items} />
      </Popover>
    </ComboBox>
  );
}
