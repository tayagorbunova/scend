import type { PropsWithChildren } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components";

type LabSwitchProps = PropsWithChildren<{
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
}>;

export function LabSwitch({ isSelected, onChange, children }: LabSwitchProps) {
  return (
    <CheckboxField isSelected={isSelected} onChange={onChange}>
      <CheckboxButton className="cb">
        <span className="cb__track" aria-hidden="true">
          <span className="cb__knob" />
        </span>
        <span className="cb__label">{children}</span>
      </CheckboxButton>
    </CheckboxField>
  );
}
