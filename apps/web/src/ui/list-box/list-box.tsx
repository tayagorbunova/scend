"use client";

import type { ReactNode } from "react";
import { ListBox as AriaListBox, ListBoxItem, type Selection } from "react-aria-components";
import styles from "./list-box.module.css";

type ListBoxOption = {
  id: string;
  label: string;
  icon?: ReactNode;
};

type ListBoxProps = {
  label: string;
  items: ListBoxOption[];
  selectedKey: ListBoxOption["id"] | null;
  onSelectionChange: (id: ListBoxOption["id"]) => void;
};

export default function ListBox({ label, items, selectedKey, onSelectionChange }: ListBoxProps) {
  let selectedKeys: ListBoxOption["id"][] = [];

  if (selectedKey !== null) {
    selectedKeys = [selectedKey];
  }

  function handleSelectionChange(selection: Selection) {
    if (selection === "all") {
      return;
    }

    const [key] = selection;

    if (key !== undefined) {
      onSelectionChange(String(key));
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
          {item.icon && <span className={styles.icon}>{item.icon}</span>}
          <span className={styles.label}>{item.label}</span>
        </ListBoxItem>
      )}
    </AriaListBox>
  );
}
