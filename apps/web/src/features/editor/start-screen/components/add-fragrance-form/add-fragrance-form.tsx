import {
  CONCENTRATIONS,
  FRAGRANCE_TEXT_MAX_LENGTH,
  type AddFragranceResult,
  type Concentration,
} from "@scend/contracts";
import { useId, useState, type SubmitEvent } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { Select } from "@/ui/select";
import { TextField } from "@/ui/text-field";
import { CONCENTRATION_LABELS } from "../../../constants/concentration-labels";
import { getAddFragranceErrorMessage, useAddFragrance } from "./use-add-fragrance";
import styles from "./add-fragrance-form.module.css";

const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

const CONCENTRATION_OPTIONS = CONCENTRATIONS.map((concentration) => ({
  id: concentration,
  label: CONCENTRATION_LABELS[concentration],
}));

type AddFragranceFormProps = {
  defaultName: string;
  onAdd: (result: AddFragranceResult) => void;
};

function validateName(value: string) {
  if (value !== "" && !LETTER_OR_NUMBER.test(value)) {
    return "Use at least one letter or number.";
  }

  return null;
}

function readField(formData: FormData, name: string) {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function isConcentration(id: string): id is Concentration {
  return CONCENTRATIONS.some((concentration) => concentration === id);
}

export function AddFragranceForm({ defaultName, onAdd }: AddFragranceFormProps) {
  const add = useAddFragrance();
  const [concentration, setConcentration] = useState<Concentration>("unknown");
  const headingId = useId();

  function handleConcentrationSelect(id: string) {
    if (isConcentration(id)) {
      setConcentration(id);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (add.isPending) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    // A mutate callback doesn't run once the form has closed, so a late add can't replace the user's pick: https://tanstack.com/query/v5/docs/framework/react/guides/mutations#mutation-side-effects
    add.mutate(
      {
        brandName: readField(formData, "brandName"),
        name: readField(formData, "name"),
        concentration,
      },
      { onSuccess: onAdd },
    );
  }

  return (
    <form className={styles.form} aria-labelledby={headingId} onSubmit={handleSubmit}>
      <div className={styles.clip}>
        <div className={styles.sheet}>
          <h2 id={headingId} className={styles.title}>
            Add your fragrance
          </h2>
          <fieldset className={styles.fields} disabled={add.isPending}>
            <TextField
              label="Brand"
              name="brandName"
              maxLength={FRAGRANCE_TEXT_MAX_LENGTH}
              validate={validateName}
              isRequired
              autoFocus
            />
            <TextField
              label="Name"
              name="name"
              defaultValue={defaultName}
              maxLength={FRAGRANCE_TEXT_MAX_LENGTH}
              validate={validateName}
              isRequired
            />
            <Select
              label="Concentration"
              items={CONCENTRATION_OPTIONS}
              selectedId={concentration}
              onSelect={handleConcentrationSelect}
            />
            <div className={styles.submit}>
              <Button type="submit" variant="brand" isPending={add.isPending}>
                Add fragrance
              </Button>
            </div>
          </fieldset>
          {add.error && <Message kind="alert">{getAddFragranceErrorMessage(add.error)}</Message>}
        </div>
      </div>
    </form>
  );
}
