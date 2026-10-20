"use client";

import type { ReactNode } from "react";
import { ListBox as AriaListBox, ListBoxItem, type Selection } from "react-aria-components";
import { OptionCheck } from "../field";
import styles from "./list-box.module.css";

export type ListBoxOption = {
  id: string;
  label: string;
  icon?: ReactNode;
};

type ListBoxProps = {
  label: string;
  items: ListBoxOption[];
  selectedId: ListBoxOption["id"] | null;
  onSelect: (id: ListBoxOption["id"]) => void;
};

export function ListBox({ label, items, selectedId, onSelect }: ListBoxProps) {
  const selectedKeys = selectedId === null ? [] : [selectedId];

  function handleSelectionChange(selection: Selection) {
    if (selection === "all") {
      return;
    }

    const [key] = selection;

    if (key !== undefined) {
      onSelect(String(key));
    }
  }

  return (
    <AriaListBox
      aria-label={label}
      items={items}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedKeys}
      className={styles.listBox}
      onSelectionChange={handleSelectionChange}
    >
      {(item) => (
        <ListBoxItem id={item.id} textValue={item.label} className={styles.item}>
          {({ isSelected }) => (
            <>
              {item.icon && <span className={styles.icon}>{item.icon}</span>}
              <span className={styles.label}>{item.label}</span>
              {isSelected && <OptionCheck />}
            </>
          )}
        </ListBoxItem>
      )}
    </AriaListBox>
  );
}
