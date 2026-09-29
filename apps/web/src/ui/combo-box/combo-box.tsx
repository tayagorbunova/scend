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
import { AccentRing } from "../accent-ring";
import { FIELD_POPOVER_OFFSET, FieldError, type FieldVariant } from "../field";
import fieldStyles from "../field/field.module.css";
import popoverStyles from "../field/field-popover.module.css";
import { Spinner } from "../spinner";
import styles from "./combo-box.module.css";

type ComboBoxOption = {
  id: string;
  label: string;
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
  description?: string;
  errorMessage?: string;
  inputValue: string;
  inputRef?: Ref<HTMLInputElement>;
  options: ComboBoxOption[];
  emptyMessage: string;
  selectedKey: ComboBoxOption["id"] | null;
  action?: ComboBoxAction;
  isLoading?: boolean;
  variant?: FieldVariant;
  onInputChange: (value: string) => void;
  onSelect: (id: ComboBoxOption["id"]) => void;
};

function keepEveryOption() {
  return true;
}

export default function ComboBox({
  label,
  isLabelHidden = false,
  placeholder,
  description,
  errorMessage,
  inputValue,
  inputRef,
  options,
  emptyMessage,
  selectedKey,
  action,
  isLoading = false,
  variant = "underlined",
  onInputChange,
  onSelect,
}: ComboBoxProps) {
  let labelClassName = fieldStyles.label;

  if (isLabelHidden) {
    labelClassName = fieldStyles.hiddenLabel;
  }

  function renderEmptyState() {
    return <span className={styles.empty}>{emptyMessage}</span>;
  }

  function handleSelectionChange(key: Key | null) {
    if (key === null) {
      return;
    }

    onSelect(String(key));
  }

  return (
    <AriaComboBox
      className={`${fieldStyles.field} ${fieldStyles[variant]}`}
      inputValue={inputValue}
      selectedKey={selectedKey}
      isInvalid={errorMessage !== undefined}
      allowsCustomValue
      allowsEmptyCollection
      defaultFilter={keepEveryOption}
      onInputChange={onInputChange}
      onSelectionChange={handleSelectionChange}
    >
      <Label className={labelClassName}>{label}</Label>
      <span className={fieldStyles.control}>
        <Input
          ref={inputRef}
          className={`${fieldStyles.input} ${styles.input}`}
          placeholder={placeholder}
        />
        {variant === "underlined" && <span className={fieldStyles.accentLine} aria-hidden="true" />}
        {isLoading && (
          <span className={styles.loading}>
            <Spinner />
          </span>
        )}
        {variant === "filled" && <AccentRing shape="rounded" />}
      </span>
      {description && (
        <Text slot="description" className={fieldStyles.description}>
          {description}
        </Text>
      )}
      <FieldError>{errorMessage}</FieldError>
      <Popover
        className={popoverStyles.popover}
        placement="bottom start"
        offset={FIELD_POPOVER_OFFSET}
      >
        <ListBox className={popoverStyles.listBox} renderEmptyState={renderEmptyState}>
          <Collection items={options}>
            {(option) => (
              <ListBoxItem id={option.id} textValue={option.label} className={popoverStyles.option}>
                <Text slot="label">{option.label}</Text>
                {option.description && (
                  <Text slot="description" className={popoverStyles.optionDescription}>
                    {option.description}
                  </Text>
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
