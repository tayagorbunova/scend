"use client";

import {
  Button,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  type Key,
} from "react-aria-components";
import { OptionCheck, type FieldVariant } from "../field";
import popoverStyles from "../field/field-popover.module.css";
import fieldStyles from "../field/field.module.css";
import { ChevronDownIcon } from "../icons";
import type { ListBoxOption } from "../list-box";
import { OVERLAY_OFFSET } from "../popover/overlay-offset";
import surfaceStyles from "../popover/overlay-surface.module.css";
import styles from "./select.module.css";

type SelectOption = Pick<ListBoxOption, "id" | "label">;

type SelectProps = {
  label: string;
  items: SelectOption[];
  selectedId: SelectOption["id"];
  variant?: FieldVariant;
  onSelect: (id: SelectOption["id"]) => void;
};

export function Select({
  label,
  items,
  selectedId,
  variant = "underlined",
  onSelect,
}: SelectProps) {
  function handleSelectionChange(key: Key | null) {
    if (key !== null) {
      onSelect(String(key));
    }
  }

  return (
    <AriaSelect
      className={`${fieldStyles.field} ${fieldStyles[variant]}`}
      selectedKey={selectedId}
      onSelectionChange={handleSelectionChange}
    >
      <Label className={fieldStyles.label}>{label}</Label>
      <span className={fieldStyles.control}>
        <Button className={`${fieldStyles.input} ${styles.trigger}`}>
          <SelectValue className={styles.value} />
          <span className={styles.chevron}>
            <ChevronDownIcon />
          </span>
        </Button>
        {variant === "underlined" && <span className={fieldStyles.accentLine} aria-hidden="true" />}
      </span>
      <Popover
        className={`${surfaceStyles.surface} ${popoverStyles.popover}`}
        placement="bottom start"
        offset={OVERLAY_OFFSET}
      >
        <ListBox className={popoverStyles.listBox} items={items}>
          {(item) => (
            <ListBoxItem textValue={item.label} className={popoverStyles.option}>
              {({ isSelected }) => (
                <>
                  <span className={popoverStyles.optionText}>{item.label}</span>
                  {isSelected && <OptionCheck />}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
