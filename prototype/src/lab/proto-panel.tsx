import { useState } from "react";
import { Link } from "react-router";
import { saveStartingCollection } from "@/fake-api/save-starting-collection";
import { resetDemoData } from "@/fake-api/seed";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { LAB_ROUTE } from "./lab-route";
import "./proto-panel.css";

export function ProtoPanel() {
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
    <div className="prototype-switcher" data-lab-chrome>
      {isOpen && (
        <section
          id="prototype-switcher-panel"
          className="prototype-switcher__panel"
          aria-label="Prototype panel"
        >
          <h2 className="prototype-switcher__title">Prototype</h2>
          <Link className="prototype-switcher__link" to={LAB_ROUTE} onClick={() => setIsOpen(false)}>
            Open the lab
          </Link>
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
