import type { PropsWithChildren } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components";

type LabSwitchProps = PropsWithChildren<{
  labelFont: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
}>;

export function LabSwitch({ labelFont, isSelected, onChange, children }: LabSwitchProps) {
  return (
    <CheckboxField isSelected={isSelected} onChange={onChange}>
      <CheckboxButton className="cb" data-label-font={labelFont}>
        <span className="cb__track" aria-hidden="true">
          <span className="cb__knob" />
        </span>
        <span className="cb__label">{children}</span>
      </CheckboxButton>
    </CheckboxField>
  );
}
