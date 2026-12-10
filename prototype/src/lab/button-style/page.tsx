import { useEffect } from "react";
import "../../../../apps/web/src/styles/globals.css";
import {
  ArrowLeftIcon,
  BinIcon,
  BorderIcon,
  CheckIcon,
  CloseIcon,
  EffectIcon,
  ImageIcon,
  LayersIcon,
  PlusIcon,
  TextIcon,
} from "../../../../apps/web/src/ui/icons";
import { stageControls } from "../registry";
import type { Control, Values } from "../types";
import { useExploration } from "../use-exploration";
import { CreateScreen } from "./create-screen";
import { buttonStyle } from "./definition";
import { LabButton, LabIconButton, useFakeSave } from "./lab-buttons";
import "./button-style.css";

function toCssValue(value: Values[string] | undefined, control: Control) {
  if (control.kind !== "range") {
    return value;
  }

  return control.unit === "%" ? Number(value) / 100 : `${value}${control.unit}`;
}

export default function ButtonStylePage() {
  const { current, values, key } = useExploration("button-style");
  const stamp = useFakeSave();
  const fragrance = useFakeSave();

  const controls = stageControls(buttonStyle.stage, current);
  const cssVars = Object.entries(controls).map(([name, control]) => [`--bs-${name}`, String(toCssValue(values[name], control))]);
  const cssVarsKey = JSON.stringify(cssVars);

  // Popovers and tooltips render outside <main>, so the values go on the root element while this page is open.
  useEffect(() => {
    const root = document.documentElement;
    const entries: [string, string][] = JSON.parse(cssVarsKey);

    entries.forEach(([name, value]) => root.style.setProperty(name, value));

    return () => entries.forEach(([name]) => root.style.removeProperty(name));
  }, [cssVarsKey]);

  return (
    <main key={key} className="bs">
      <CreateScreen />

      <header className="bs-header">
        <LabIconButton kind="tertiary" label="Back to collection">
          <ArrowLeftIcon />
        </LabIconButton>
        <h1>Collection</h1>
        <div className="bs-header__actions">
          <LabButton kind="primary" isPending={stamp.isPending} onPress={stamp.save}>
            Make a stamp
          </LabButton>
          <LabIconButton kind="brand" label="Log what you're wearing">
            <PlusIcon />
          </LabIconButton>
        </div>
      </header>

      <div className="bs-grid">
        <section className="bs-card">
          <h2>Delete this stamp?</h2>
          <p>Its diary entries and wears stay in your log.</p>
          <div className="bs-card__actions">
            <LabButton kind="quiet">Keep</LabButton>
            <LabButton kind="danger">Delete</LabButton>
          </div>
        </section>

        <section className="bs-card">
          <h2>Couldn’t load your stamps</h2>
          <p>Check your connection and try again.</p>
          <div className="bs-card__actions">
            <LabButton kind="secondary">Try again</LabButton>
          </div>
        </section>

        <section className="bs-card">
          <h2>Add a fragrance</h2>
          <p>Baccarat Rouge 540 · Extrait de Parfum</p>
          <div className="bs-card__actions">
            <LabButton kind="quiet">Cancel</LabButton>
            <LabButton kind="text">Search again</LabButton>
            <LabButton kind="primary" isPending={fragrance.isPending} onPress={fragrance.save}>
              Add fragrance
            </LabButton>
          </div>
        </section>

        <section className="bs-card">
          <h2>Small and disabled</h2>
          <div className="bs-card__actions">
            <LabButton kind="primary" size="sm">
              Save
            </LabButton>
            <LabButton kind="secondary" size="sm">
              Cancel
            </LabButton>
            <LabButton kind="primary" isDisabled>
              Continue
            </LabButton>
          </div>
        </section>
      </div>

      <section className="bs-editor">
        <div className="bs-toolbar" role="toolbar" aria-label="Stamp tools">
          <LabIconButton kind="ghost" label="Layers">
            <LayersIcon />
          </LabIconButton>
          <LabIconButton kind="ghost" label="Effects">
            <EffectIcon />
          </LabIconButton>
          <LabIconButton kind="ghost" label="Border">
            <BorderIcon />
          </LabIconButton>
          <LabIconButton kind="ghost" label="Add text">
            <TextIcon />
          </LabIconButton>
          <LabIconButton kind="ghost" label="Photo">
            <ImageIcon />
          </LabIconButton>
        </div>
        <div className="bs-toolbar">
          <LabIconButton kind="danger" label="Delete stamp">
            <BinIcon />
          </LabIconButton>
          <LabIconButton kind="tertiary" label="Close">
            <CloseIcon />
          </LabIconButton>
          <LabIconButton kind="brand" label="Save">
            <CheckIcon />
          </LabIconButton>
        </div>
      </section>
    </main>
  );
}
