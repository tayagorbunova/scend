import { useState } from "react";
import { resetValues, setValue } from "./lab-store";
import type { Control, Controls, Values } from "./types";

type ControlsPanelProps = {
  explorationId: string;
  optionName: string;
  valuesKey: string;
  controls: Controls;
  values: Values;
};

function formatValue(control: Control, value: number | string) {
  return control.kind === "range" ? `${value}${control.unit}` : String(value);
}

export function ControlsPanel({ explorationId, optionName, valuesKey, controls, values }: ControlsPanelProps) {
  const [copied, setCopied] = useState(false);
  const entries = Object.entries(controls);

  async function handleCopy() {
    const settings = entries
      .map(([name, control]) => `${control.label.toLowerCase()} ${formatValue(control, values[name] ?? control.default)}`)
      .join(", ");

    await navigator.clipboard.writeText(`${explorationId} / ${optionName}: ${settings}`);
    setCopied(true);
  }

  if (entries.length === 0) {
    return <p className="lab-controls">No controls for this one.</p>;
  }

  return (
    <section id="lab-controls" className="lab-controls" aria-label="Controls">
      {entries.map(([name, control]) => {
        const value = values[name] ?? control.default;
        const inputId = `lab-control-${name}`;

        return (
          <div key={name} className="lab-controls__row">
            <label htmlFor={inputId}>{control.label}</label>
            {control.kind === "range" && (
              <input
                id={inputId}
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={value}
                onChange={(event) => setValue(explorationId, valuesKey, name, Number(event.target.value))}
              />
            )}
            {control.kind === "colour" && (
              <input
                id={inputId}
                type="color"
                value={String(value)}
                onChange={(event) => setValue(explorationId, valuesKey, name, event.target.value)}
              />
            )}
            {control.kind === "choice" && (
              <select
                id={inputId}
                value={String(value)}
                onChange={(event) => setValue(explorationId, valuesKey, name, event.target.value)}
              >
                {control.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            )}
            <output htmlFor={inputId}>{formatValue(control, value)}</output>
          </div>
        );
      })}
      <div className="lab-controls__actions">
        <button
          type="button"
          onClick={() => {
            resetValues(explorationId, valuesKey);
            setCopied(false);
          }}
        >
          Reset
        </button>
        <button type="button" onClick={() => void handleCopy()}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}
