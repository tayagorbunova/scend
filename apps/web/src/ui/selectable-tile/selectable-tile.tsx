"use client";

import type { ReactNode } from "react";
import { ToggleButton } from "react-aria-components";
import { CheckIcon } from "../icons";
import styles from "./selectable-tile.module.css";

type SelectableTileProps = {
  picture: ReactNode;
  title: string;
  caption: string;
  tilt: "left" | "right";
  isSelected: boolean;
  isDisabled?: boolean;
  onChange: (isSelected: boolean) => void;
};

export function SelectableTile({
  picture,
  title,
  caption,
  tilt,
  isSelected,
  isDisabled = false,
  onChange,
}: SelectableTileProps) {
  return (
    <ToggleButton
      className={styles.tile}
      data-tilt={tilt}
      isSelected={isSelected}
      isDisabled={isDisabled}
      onChange={onChange}
    >
      <span className={styles.picture} aria-hidden="true">
        {picture}
        {isSelected && (
          <span className={styles.check}>
            <CheckIcon />
          </span>
        )}
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.caption}>{caption}</span>
    </ToggleButton>
  );
}
