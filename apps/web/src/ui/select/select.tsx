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
import styles from "./select.module.css";

type SelectItem = {
  id: string;
  label: string;
};

type SelectProps = {
  label: string;
  items: SelectItem[];
  selectedKey: SelectItem["id"];
  onSelectionChange: (id: SelectItem["id"]) => void;
};

export default function Select({ label, items, selectedKey, onSelectionChange }: SelectProps) {
  function handleSelectionChange(key: Key | null) {
    if (key === null) {
      return;
    }

    onSelectionChange(String(key));
  }

  return (
    <AriaSelect
      className={styles.select}
      selectedKey={selectedKey}
      onSelectionChange={handleSelectionChange}
    >
      <Label className={styles.label}>{label}</Label>
      <Button className={styles.trigger}>
        <SelectValue />
        <span aria-hidden="true">▾</span>
      </Button>
      <Popover className={styles.popover}>
        <ListBox items={items}>
          {(item) => <ListBoxItem className={styles.item}>{item.label}</ListBoxItem>}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
