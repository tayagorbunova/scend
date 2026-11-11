"use client";

import { useId, type CSSProperties } from "react";
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components";
import type { ListBoxOption } from "../list-box";
import styles from "./choice-group.module.css";

export type ChoiceOption = Pick<ListBoxOption, "id" | "label"> & {
  emoji: string;
  tint: string;
};

type ChoiceGroupProps = {
  label: string;
  options: ChoiceOption[];
  selectedIds: ChoiceOption["id"][];
  onToggle: (id: ChoiceOption["id"]) => void;
};

export function ChoiceGroup({ label, options, selectedIds, onToggle }: ChoiceGroupProps) {
  const labelId = useId();

  function handleSelectionChange(keys: Set<Key>) {
    const toggled = options.find(
      (option) => keys.has(option.id) !== selectedIds.includes(option.id),
    );

    if (toggled) {
      onToggle(toggled.id);
    }
  }

  return (
    <div className={styles.group}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <ToggleButtonGroup
        className={styles.choices}
        aria-labelledby={labelId}
        selectionMode="multiple"
        selectedKeys={selectedIds}
        onSelectionChange={handleSelectionChange}
      >
        {options.map((option) => (
          <ToggleButton
            key={option.id}
            id={option.id}
            className={styles.choice}
            style={{ "--choice-group-tint": option.tint } as CSSProperties}
          >
            <span className={styles.emoji} aria-hidden="true">
              {option.emoji}
            </span>
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
}
