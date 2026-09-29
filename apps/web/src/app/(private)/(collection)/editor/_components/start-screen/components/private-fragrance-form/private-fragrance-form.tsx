"use client";

import { useId, useState, type SubmitEvent } from "react";
import {
  CONCENTRATIONS,
  MAX_BRAND_NAME_LENGTH,
  MAX_FRAGRANCE_NAME_LENGTH,
  concentrationSchema,
  type Concentration,
  type Fragrance,
} from "@scend/contracts";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { Select } from "@/ui/select";
import { TextField } from "@/ui/text-field";
import { CONCENTRATION_LABELS } from "../../constants";
import { useAddPrivateFragrance } from "./hooks";
import styles from "./private-fragrance-form.module.css";

const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

const CONCENTRATION_ITEMS = CONCENTRATIONS.map((concentration) => ({
  id: concentration,
  label: CONCENTRATION_LABELS[concentration],
}));

type PrivateFragranceFormProps = {
  defaultName: string;
  onAdd: (fragrance: Fragrance) => void;
};

function validateName(value: string) {
  if (value !== "" && !LETTER_OR_NUMBER.test(value)) {
    return "Use at least one letter or number.";
  }

  return null;
}

export default function PrivateFragranceForm({ defaultName, onAdd }: PrivateFragranceFormProps) {
  const { addState, addFragrance } = useAddPrivateFragrance(onAdd);

  const [concentration, setConcentration] = useState<Concentration>("unknown");

  const headingId = useId();
  const isAdding = addState.status === "adding";

  function handleConcentrationChange(id: string) {
    const result = concentrationSchema.safeParse(id);

    if (result.success) {
      setConcentration(result.data);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    void addFragrance({
      brandName: String(formData.get("brandName") ?? ""),
      name: String(formData.get("name") ?? ""),
      concentration,
    });
  }

  return (
    <form className={styles.form} aria-labelledby={headingId} onSubmit={handleSubmit}>
      <h2 id={headingId} className={styles.title}>
        Add your perfume
      </h2>
      <fieldset className={styles.fields} disabled={isAdding}>
        <TextField
          variant="filled"
          label="Brand"
          name="brandName"
          maxLength={MAX_BRAND_NAME_LENGTH}
          validate={validateName}
          isRequired
          autoFocus
        />
        <TextField
          variant="filled"
          label="Name"
          name="name"
          defaultValue={defaultName}
          maxLength={MAX_FRAGRANCE_NAME_LENGTH}
          validate={validateName}
          isRequired
        />
        <Select
          variant="filled"
          label="Concentration"
          items={CONCENTRATION_ITEMS}
          selectedKey={concentration}
          onSelectionChange={handleConcentrationChange}
        />
        <Button type="submit" variant="secondary" isPending={isAdding}>
          Add perfume
        </Button>
      </fieldset>
      {addState.status === "error" && <Message kind="alert">{addState.message}</Message>}
    </form>
  );
}
