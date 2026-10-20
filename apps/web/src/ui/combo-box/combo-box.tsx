"use client";

import type { Ref } from "react";
import {
  ComboBox as AriaComboBox,
  Collection,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Text,
  type Key,
} from "react-aria-components";
import { FieldError, OptionCheck, type FieldVariant } from "../field";
import popoverStyles from "../field/field-popover.module.css";
import fieldStyles from "../field/field.module.css";
import type { ListBoxOption } from "../list-box";
import { OVERLAY_OFFSET } from "../popover/overlay-offset";
import surfaceStyles from "../popover/overlay-surface.module.css";
import { Spinner } from "../spinner";
import styles from "./combo-box.module.css";

const LOADING_LABEL = "Searching";

export type ComboBoxOption = Pick<ListBoxOption, "id" | "label"> & {
  description?: string;
};

type ComboBoxAction = {
  label: string;
  onAction: () => void;
};

type ComboBoxProps = {
  label: string;
  isLabelHidden?: boolean;
  placeholder?: string;
  errorMessage?: string;
  inputValue: string;
  inputRef?: Ref<HTMLInputElement>;
  options: ComboBoxOption[];
  emptyMessage: string;
  selectedId: ComboBoxOption["id"] | null;
  action?: ComboBoxAction;
  isLoading?: boolean;
  variant?: FieldVariant;
  onInputChange: (value: string) => void;
  onSelect: (id: ComboBoxOption["id"]) => void;
};

function keepEveryOption() {
  return true;
}

export function ComboBox({
  label,
  isLabelHidden = false,
  placeholder,
  errorMessage,
  inputValue,
  inputRef,
  options,
  emptyMessage,
  selectedId,
  action,
  isLoading = false,
  variant = "underlined",
  onInputChange,
  onSelect,
}: ComboBoxProps) {
  let ariaLabel;

  if (isLabelHidden) {
    ariaLabel = label;
  }

  function renderEmptyState() {
    return <span className={styles.empty}>{emptyMessage}</span>;
  }

  function handleSelectionChange(key: Key | null) {
    if (key !== null) {
      onSelect(String(key));
    }
  }

  return (
    <AriaComboBox
      className={`${fieldStyles.field} ${fieldStyles[variant]}`}
      aria-label={ariaLabel}
      inputValue={inputValue}
      selectedKey={selectedId}
      isInvalid={errorMessage !== undefined}
      allowsCustomValue
      allowsEmptyCollection
      defaultFilter={keepEveryOption}
      onInputChange={onInputChange}
      onSelectionChange={handleSelectionChange}
    >
      {!isLabelHidden && <Label className={fieldStyles.label}>{label}</Label>}
      <span className={fieldStyles.control}>
        <Input
          ref={inputRef}
          className={`${fieldStyles.input} ${styles.input}`}
          placeholder={placeholder}
        />
        {variant === "underlined" && <span className={fieldStyles.accentLine} aria-hidden="true" />}
        {isLoading && (
          <span className={styles.loading}>
            <Spinner label={LOADING_LABEL} />
          </span>
        )}
      </span>
      <FieldError>{errorMessage}</FieldError>
      <Popover
        className={`${surfaceStyles.surface} ${popoverStyles.popover}`}
        placement="bottom start"
        offset={OVERLAY_OFFSET}
      >
        <ListBox className={popoverStyles.listBox} renderEmptyState={renderEmptyState}>
          <Collection items={options}>
            {(option) => (
              <ListBoxItem id={option.id} textValue={option.label} className={popoverStyles.option}>
                {({ isSelected }) => (
                  <>
                    <span className={popoverStyles.optionText}>
                      <Text slot="label">{option.label}</Text>
                      {option.description && (
                        <Text slot="description" className={popoverStyles.optionDescription}>
                          {option.description}
                        </Text>
                      )}
                    </span>
                    {isSelected && <OptionCheck />}
                  </>
                )}
              </ListBoxItem>
            )}
          </Collection>
          {action && (
            <ListBoxItem
              textValue={action.label}
              className={`${popoverStyles.option} ${styles.action}`}
              onAction={action.onAction}
            >
              {action.label}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}
