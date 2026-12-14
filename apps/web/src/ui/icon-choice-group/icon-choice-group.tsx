"use client";

import type { ReactNode } from "react";
import { RadioButton, RadioField, RadioGroup } from "react-aria-components";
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
  return (
    <RadioGroup
      aria-label={label}
      className={styles.group}
      orientation="horizontal"
      value={selectedId}
      onChange={(id) => onSelect(id as Id)}
    >
      {options.map((option) => (
        <RadioField key={option.id} value={option.id} className={styles.field}>
          <RadioButton className={styles.option}>
            <span className={styles.icon}>{option.icon}</span>
            {option.label}
          </RadioButton>
        </RadioField>
      ))}
    </RadioGroup>
  );
}
