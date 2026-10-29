import { useEffect, useRef, useState } from "react";
import { resetValues, setValue } from "./lab-store";
import type { Control, Controls, Values } from "./types";

type ControlsPanelProps = {
  explorationId: string;
  optionName: string;
  valuesKey: string;
  controls: Controls;
  values: Values;
};

type CopyResult = { line: string; status: "copied" | "blocked" };

function formatValue(control: Control, value: number | string) {
  return control.kind === "range" ? `${value}${control.unit}` : String(value);
}

export function ControlsPanel({ explorationId, optionName, valuesKey, controls, values }: ControlsPanelProps) {
  const [copy, setCopy] = useState<CopyResult | null>(null);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const entries = Object.entries(controls);
  const settings = entries
    .map(([name, control]) => `${control.label.toLowerCase()} ${formatValue(control, values[name] ?? control.default)}`)
    .join(", ");
  const line = `${explorationId} / ${optionName}: ${settings}`;
  const result = copy !== null && copy.line === line ? copy.status : null;

  useEffect(() => {
    if (result === "blocked") {
      fallbackRef.current?.focus();
      fallbackRef.current?.select();
    }
  }, [result]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(line);
      setCopy({ line, status: "copied" });
    } catch {
      setCopy({ line, status: "blocked" });
    }
  }

  if (entries.length === 0) {
    return <p id="lab-controls" className="lab-controls">No controls for this one.</p>;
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
                onChange={(event) => setValue(explorationId, valuesKey, name, Number(event.target.value), control.default)}
              />
            )}
            {control.kind === "colour" && (
              <input
                id={inputId}
                type="color"
                value={String(value)}
                onChange={(event) => setValue(explorationId, valuesKey, name, event.target.value, control.default)}
              />
            )}
            {control.kind === "choice" && (
              <select
                id={inputId}
                value={String(value)}
                onChange={(event) => setValue(explorationId, valuesKey, name, event.target.value, control.default)}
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
      {result === "blocked" && (
        <div className="lab-controls__fallback">
          <label htmlFor="lab-copy-line">Copy this line</label>
          <textarea id="lab-copy-line" ref={fallbackRef} readOnly rows={3} value={line} />
        </div>
      )}
      <div className="lab-controls__actions">
        <button
          type="button"
          onClick={() => {
            resetValues(explorationId, valuesKey);
            setCopy(null);
          }}
        >
          Reset
        </button>
        <button type="button" onClick={() => void handleCopy()}>
          {result === "copied" ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}
