"use client";

import {
  CONCENTRATIONS,
  PERFUME_TEXT_MAX_LENGTH,
  type Concentration,
  type Perfume,
} from "@scend/contracts";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { Select } from "@/ui/select";
import { TextField } from "@/ui/text-field";
import { CONCENTRATION_LABELS } from "../constants/concentration-labels";
import { getAddPerfumeErrorMessage, useAddPerfume } from "./use-add-perfume";
import styles from "./add-perfume-form.module.css";

const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

const CONCENTRATION_OPTIONS = CONCENTRATIONS.map((concentration) => ({
  id: concentration,
  label: CONCENTRATION_LABELS[concentration],
}));

type AddPerfumeFormProps = {
  defaultName: string;
  onAdd: (perfume: Perfume) => void;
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

export function AddPerfumeForm({ defaultName, onAdd }: AddPerfumeFormProps) {
  const add = useAddPerfume(onAdd);
  const [concentration, setConcentration] = useState<Concentration>("unknown");
  const headingId = useId();

  function handleConcentrationSelect(id: string) {
    if (isConcentration(id)) {
      setConcentration(id);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (add.isPending) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    add.mutate({
      brandName: readField(formData, "brandName"),
      name: readField(formData, "name"),
      concentration,
    });
  }

  return (
    <form className={styles.form} aria-labelledby={headingId} onSubmit={handleSubmit}>
      <h2 id={headingId} className={styles.title}>
        Add your perfume
      </h2>
      <fieldset className={styles.fields} disabled={add.isPending}>
        <TextField
          variant="filled"
          label="Brand"
          name="brandName"
          maxLength={PERFUME_TEXT_MAX_LENGTH}
          validate={validateName}
          isRequired
          autoFocus
        />
        <TextField
          variant="filled"
          label="Name"
          name="name"
          defaultValue={defaultName}
          maxLength={PERFUME_TEXT_MAX_LENGTH}
          validate={validateName}
          isRequired
        />
        <Select
          variant="filled"
          label="Concentration"
          items={CONCENTRATION_OPTIONS}
          selectedId={concentration}
          onSelect={handleConcentrationSelect}
        />
        <div className={styles.submit}>
          <Button type="submit" variant="secondary" isPending={add.isPending}>
            Add perfume
          </Button>
        </div>
      </fieldset>
      {add.error && <Message kind="alert">{getAddPerfumeErrorMessage(add.error)}</Message>}
    </form>
  );
}
