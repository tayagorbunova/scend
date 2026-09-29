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
import { AccentRing } from "../accent-ring";
import { FIELD_POPOVER_OFFSET, type FieldVariant } from "../field";
import fieldStyles from "../field/field.module.css";
import popoverStyles from "../field/field-popover.module.css";
import { ChevronDownIcon } from "../icons";
import styles from "./select.module.css";

type SelectItem = {
  id: string;
  label: string;
};

type SelectProps = {
  label: string;
  items: SelectItem[];
  selectedKey: SelectItem["id"];
  variant?: FieldVariant;
  onSelectionChange: (id: SelectItem["id"]) => void;
};

export default function Select({
  label,
  items,
  selectedKey,
  variant = "underlined",
  onSelectionChange,
}: SelectProps) {
  function handleSelectionChange(key: Key | null) {
    if (key === null) {
      return;
    }

    onSelectionChange(String(key));
  }

  return (
    <AriaSelect
      className={`${fieldStyles.field} ${fieldStyles[variant]}`}
      selectedKey={selectedKey}
      onSelectionChange={handleSelectionChange}
    >
      <Label className={fieldStyles.label}>{label}</Label>
      <span className={fieldStyles.control}>
        <Button className={`${fieldStyles.input} ${styles.trigger}`}>
          <SelectValue />
          <ChevronDownIcon />
          {variant === "filled" && <AccentRing shape="rounded" />}
        </Button>
        {variant === "underlined" && <span className={fieldStyles.accentLine} aria-hidden="true" />}
      </span>
      <Popover
        className={popoverStyles.popover}
        placement="bottom start"
        offset={FIELD_POPOVER_OFFSET}
      >
        <ListBox className={popoverStyles.listBox} items={items}>
          {(item) => <ListBoxItem className={popoverStyles.option}>{item.label}</ListBoxItem>}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
