import { useState } from "react";
import { saveStartingCollection } from "@/fake-api/save-starting-collection";
import { resetDemoData } from "@/fake-api/seed";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { chooseOption, useExperiment } from "./experiment-choices";
import { EXPERIMENTS, type Experiment } from "./experiments";
import "./switcher.css";

type ExperimentOptionsProps = {
  experiment: Experiment;
};

function ExperimentOptions({ experiment }: ExperimentOptionsProps) {
  const choice = useExperiment(experiment.id);

  return (
    <fieldset className="prototype-switcher__experiment">
      <legend>{experiment.label}</legend>
      {experiment.options.map((option) => (
        <label key={option} className="prototype-switcher__option">
          <input
            type="radio"
            name={experiment.id}
            checked={choice === option}
            onChange={() => chooseOption(experiment.id, option)}
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

export function Switcher() {
  const [isOpen, setIsOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleReset() {
    if (!window.confirm("Reset demo data? Stamps you made here will be deleted.")) {
      return;
    }

    setIsBusy(true);
    setStatus(null);

    try {
      await resetDemoData();
      window.location.assign(COLLECTION_ROUTE);
    } catch (error) {
      setIsBusy(false);
      setStatus(error instanceof Error ? error.message : "Resetting failed.");
    }
  }

  async function handleSaveStartingCollection() {
    if (!window.confirm("Make the current stamps the starting collection for everyone?")) {
      return;
    }

    setIsBusy(true);
    setStatus(null);

    try {
      await saveStartingCollection();
      setStatus("Saved. Commit prototype/src/fake-api/seed to keep it.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Saving failed.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="prototype-switcher">
      {isOpen && (
        <section
          id="prototype-switcher-panel"
          className="prototype-switcher__panel"
          aria-label="Prototype switcher"
        >
          <h2 className="prototype-switcher__title">Prototype</h2>
          {EXPERIMENTS.length === 0 && <p>No experiments yet.</p>}
          {EXPERIMENTS.map((experiment) => (
            <ExperimentOptions key={experiment.id} experiment={experiment} />
          ))}
          <button type="button" disabled={isBusy} onClick={() => void handleReset()}>
            Reset demo data
          </button>
          {import.meta.env.DEV && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSaveStartingCollection()}
            >
              Save as starting collection
            </button>
          )}
          {status && <p role="status">{status}</p>}
        </section>
      )}
      <button
        type="button"
        className="prototype-switcher__toggle"
        aria-expanded={isOpen}
        aria-controls="prototype-switcher-panel"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "Close" : "Proto"}
      </button>
    </div>
  );
}
