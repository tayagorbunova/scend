import { useState, type CSSProperties, type PropsWithChildren, type ReactNode } from "react";
import { Button } from "react-aria-components";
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
import { Spinner } from "../../../../apps/web/src/ui/spinner";
import { TooltipTrigger } from "../../../../apps/web/src/ui/tooltip-trigger";
import { stageControls } from "../registry";
import type { Control, Values } from "../types";
import { useExploration } from "../use-exploration";
import { buttonStyle } from "./definition";
import "./button-style.css";

const FAKE_SAVE_MS = 1200;

const LOOKS: Record<string, { shape: "pill" | "key"; mono: "none" | "keys" | "all" }> = {
  ink: { shape: "pill", mono: "none" },
  ticket: { shape: "key", mono: "all" },
  "ticket-keys": { shape: "key", mono: "keys" },
  "ticket-sans": { shape: "key", mono: "none" },
};

type Kind = "primary" | "secondary" | "quiet" | "danger";

type IconKind = "tertiary" | "brand" | "danger" | "ghost";

function LabButton({
  kind,
  size = "md",
  isDisabled,
  isPending,
  onPress,
  children,
}: PropsWithChildren<{ kind: Kind; size?: "md" | "sm"; isDisabled?: boolean; isPending?: boolean; onPress?: () => void }>) {
  return (
    <Button
      className={`bs-button bs-button--${kind} bs-button--${size}`}
      isDisabled={isDisabled}
      isPending={isPending}
      onPress={onPress}
    >
      <span className="bs-button__label">{children}</span>
      {isPending && (
        <span className="bs-button__spinner">
          <Spinner label="Saving" />
        </span>
      )}
    </Button>
  );
}

function LabIconButton({ kind, label, children }: { kind: IconKind; label: string; children: ReactNode }) {
  return (
    <TooltipTrigger label={label} placement="bottom">
      <Button className={`bs-icon bs-icon--${kind}`} aria-label={label}>
        {children}
      </Button>
    </TooltipTrigger>
  );
}

function toCssValue(value: Values[string] | undefined, control: Control) {
  if (control.kind !== "range") {
    return value;
  }

  return control.unit === "%" ? Number(value) / 100 : `${value}${control.unit}`;
}

function useFakeSave() {
  const [isPending, setPending] = useState(false);

  function save() {
    setPending(true);
    setTimeout(() => setPending(false), FAKE_SAVE_MS);
  }

  return { isPending, save };
}

export default function ButtonStylePage() {
  const { current, values, key } = useExploration("button-style");
  const stamp = useFakeSave();
  const fragrance = useFakeSave();

  const controls = stageControls(buttonStyle.stage, current);
  const style = Object.fromEntries(
    Object.entries(controls).map(([name, control]) => [`--bs-${name}`, toCssValue(values[name], control)]),
  ) as CSSProperties;

  return (
    <main key={key} className="bs" data-shape={LOOKS[current]?.shape} data-mono={LOOKS[current]?.mono} style={style}>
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
            <LabButton kind="secondary">Search again</LabButton>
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
