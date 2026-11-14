"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components";
import styles from "./choice-group.module.css";

export type Choice<Id extends string> = {
  id: Id;
  label: string;
  icon: ReactNode;
};

type ChoiceGroupProps<Id extends string> = {
  label: string;
  choices: Choice<Id>[];
  value: Id;
  onChange: (id: Id) => void;
};

export function ChoiceGroup<Id extends string>({ label, choices, value, onChange }: ChoiceGroupProps<Id>) {
  function handleSelectionChange(keys: Set<Key>) {
    const [id] = keys as Set<Id>;

    if (id !== undefined) {
      onChange(id);
    }
  }

  return (
    <ToggleButtonGroup
      aria-label={label}
      className={styles.group}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={handleSelectionChange}
    >
      {choices.map((choice) => (
        <ToggleButton key={choice.id} id={choice.id} className={styles.choice}>
          <span className={styles.icon}>{choice.icon}</span>
          {choice.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
