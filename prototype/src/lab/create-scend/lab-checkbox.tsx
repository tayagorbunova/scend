import type { PropsWithChildren } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components";

type LabCheckboxProps = PropsWithChildren<{
  look: string;
  labelFont: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
}>;

export function LabCheckbox({ look, labelFont, isSelected, onChange, children }: LabCheckboxProps) {
  return (
    <CheckboxField isSelected={isSelected} onChange={onChange}>
      <CheckboxButton className="cb" data-look={look} data-label-font={labelFont}>
        <span className="cb__box" aria-hidden="true">
          {look === "switch" ? (
            <span className="cb__knob" />
          ) : (
            <svg className="cb__check" viewBox="0 0 16 16">
              <path d="M3.5 8.5l3 3 6-7" pathLength={1} />
            </svg>
          )}
        </span>
        <span className="cb__label">{children}</span>
      </CheckboxButton>
    </CheckboxField>
  );
}
