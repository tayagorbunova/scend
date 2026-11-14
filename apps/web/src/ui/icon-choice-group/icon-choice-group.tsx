"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components";
import type { ListBoxOption } from "../list-box";
import styles from "./icon-choice-group.module.css";

export type IconChoiceOption<Id extends string> = Pick<ListBoxOption, "label"> & {
  id: Id;
  icon: ReactNode;
};

type IconChoiceGroupProps<Id extends string> = {
  label: string;
  options: IconChoiceOption<Id>[];
  selectedId: Id;
  onSelect: (id: Id) => void;
};

export function IconChoiceGroup<Id extends string>({
  label,
  options,
  selectedId,
  onSelect,
}: IconChoiceGroupProps<Id>) {
  function handleSelectionChange(keys: Set<Key>) {
    const [id] = keys as Set<Id>;

    if (id !== undefined) {
      onSelect(id);
    }
  }

  return (
    <ToggleButtonGroup
      aria-label={label}
      className={styles.group}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[selectedId]}
      onSelectionChange={handleSelectionChange}
    >
      {options.map((option) => (
        <ToggleButton key={option.id} id={option.id} className={styles.option}>
          <span className={styles.icon}>{option.icon}</span>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
