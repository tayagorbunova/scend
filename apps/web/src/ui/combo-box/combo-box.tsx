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
  type Key,
} from "react-aria-components";
import { Badge, type BadgeTone } from "../badge";
import { FieldError, OptionCheck } from "../field";
import popoverStyles from "../field/field-popover.module.css";
import fieldStyles from "../field/field.module.css";
import { SearchIcon } from "../icons";
import type { ListBoxOption } from "../list-box";
import { OVERLAY_OFFSET } from "../popover/overlay-offset";
import surfaceStyles from "../popover/overlay-surface.module.css";
import { Spinner } from "../spinner";
import { VisuallyHidden } from "../visually-hidden";
import styles from "./combo-box.module.css";

const LOADING_LABEL = "Searching";

export type ComboBoxBadge = {
  label: string;
  tone: BadgeTone;
};

export type ComboBoxOption = Pick<ListBoxOption, "id" | "label"> & {
  description?: string;
  badge?: ComboBoxBadge;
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
  items: ComboBoxOption[];
  emptyMessage: string;
  selectedId: ComboBoxOption["id"] | null;
  action?: ComboBoxAction;
  isLoading?: boolean;
  menuTrigger?: "input" | "focus";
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
  items,
  emptyMessage,
  selectedId,
  action,
  isLoading = false,
  menuTrigger = "input",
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
      className={fieldStyles.field}
      aria-label={ariaLabel}
      inputValue={inputValue}
      value={selectedId}
      isInvalid={errorMessage !== undefined}
      allowsCustomValue
      allowsEmptyCollection
      menuTrigger={menuTrigger}
      defaultFilter={keepEveryOption}
      onInputChange={onInputChange}
      onChange={handleSelectionChange}
    >
      {!isLabelHidden && <Label className={fieldStyles.label}>{label}</Label>}
      <span className={fieldStyles.control} data-loading={isLoading || undefined}>
        <span className={styles.magnifier} aria-hidden="true">
          <SearchIcon />
        </span>
        {isLoading && (
          <span className={styles.loading}>
            <Spinner label={LOADING_LABEL} />
          </span>
        )}
        <Input
          ref={inputRef}
          className={`${fieldStyles.input} ${styles.input}`}
          placeholder={placeholder}
        />
        <span className={fieldStyles.accentLine} aria-hidden="true" />
      </span>
      <FieldError>{errorMessage}</FieldError>
      <Popover
        className={`${surfaceStyles.surface} ${popoverStyles.popover}`}
        placement="bottom start"
        offset={OVERLAY_OFFSET}
      >
        <ListBox className={popoverStyles.listBox} renderEmptyState={renderEmptyState}>
          <Collection items={items}>
            {(option) => (
              <ListBoxItem
                id={option.id}
                textValue={option.label}
                className={`${popoverStyles.option} ${styles.option}`}
              >
                {({ isSelected }) => (
                  <>
                    <span className={`${popoverStyles.optionText} ${styles.optionText}`}>
                      <span>
                        {option.label}
                        {option.badge && <VisuallyHidden>, {option.badge.label}</VisuallyHidden>}
                      </span>
                      {option.description && (
                        <span className={popoverStyles.optionDescription}>
                          <VisuallyHidden>, </VisuallyHidden>
                          {option.description}
                        </span>
                      )}
                    </span>
                    {option.badge && (
                      <span className={styles.badge} aria-hidden="true">
                        <Badge tone={option.badge.tone}>{option.badge.label}</Badge>
                      </span>
                    )}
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
