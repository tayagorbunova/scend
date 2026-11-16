import { CONCENTRATIONS, type Concentration } from "@scend/contracts";
import { useId, useState } from "react";
import {
  Button,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  TextField,
  type Key,
} from "react-aria-components";
import { CONCENTRATION_LABELS } from "../../../../apps/web/src/features/editor/constants/concentration-labels";
import { CheckIcon, ChevronDownIcon } from "../../../../apps/web/src/ui/icons";
import { LabButton } from "../button-style/lab-buttons";
import { GlideArea } from "./glide-area";

const FAKE_ADD_MS = 900;

type LabAddFormProps = {
  look: string;
  defaultName: string;
  onAdd: (name: string) => void;
};

type LineTextFieldProps = {
  label: string;
  value?: string;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
};

function LineTextField({ label, value, autoFocus, onChange }: LineTextFieldProps) {
  return (
    <TextField className="lf" value={value} autoFocus={autoFocus} isRequired onChange={onChange}>
      <Label className="lf__label">{label}</Label>
      <span className="sf__control">
        <Input className="sf__input lf__input" />
      </span>
    </TextField>
  );
}

function ConcentrationSelect() {
  const [concentration, setConcentration] = useState<Concentration>("unknown");

  function handleChange(key: Key | null) {
    const match = CONCENTRATIONS.find((option) => option === key);

    if (match) {
      setConcentration(match);
    }
  }

  return (
    <Select className="lf" value={concentration} onChange={handleChange}>
      <Label className="lf__label">Concentration</Label>
      <Button className="sf__control lf__trigger">
        <SelectValue className="lf__value" />
        <span className="lf__chevron" aria-hidden="true">
          <ChevronDownIcon />
        </span>
      </Button>
      <Popover className="sf__popover" placement="bottom start" offset={6}>
        <GlideArea>
          <ListBox className="sf__list">
            {CONCENTRATIONS.map((option) => (
              <ListBoxItem key={option} id={option} textValue={CONCENTRATION_LABELS[option]} className="sf__option">
                {({ isSelected }) => (
                  <>
                    <span className="sf__option-text">{CONCENTRATION_LABELS[option]}</span>
                    {isSelected && (
                      <span className="sf__check" aria-hidden="true">
                        <CheckIcon />
                      </span>
                    )}
                  </>
                )}
              </ListBoxItem>
            ))}
          </ListBox>
        </GlideArea>
      </Popover>
    </Select>
  );
}

export function LabAddForm({ look, defaultName, onAdd }: LabAddFormProps) {
  const headingId = useId();
  const [name, setName] = useState(defaultName);
  const [isPending, setPending] = useState(false);

  function add() {
    setPending(true);
    setTimeout(() => onAdd(name), FAKE_ADD_MS);
  }

  return (
    <section className="af" data-look={look} aria-labelledby={headingId}>
      <div className="af__clip">
        <div className="af__body">
          <h3 id={headingId} className="af__title">
            Add your fragrance
          </h3>
          <LineTextField label="Brand" autoFocus />
          <LineTextField label="Name" value={name} onChange={setName} />
          <ConcentrationSelect />
          <div className="af__submit">
            <LabButton kind="secondary" isPending={isPending} onPress={add}>
              Add fragrance
            </LabButton>
          </div>
        </div>
      </div>
    </section>
  );
}
