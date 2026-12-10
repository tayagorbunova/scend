import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useEffect, useRef, useState, type CSSProperties, type PropsWithChildren, type Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import cardStyles from "../../../../apps/web/src/features/collection/components/fragrance-card/fragrance-card.module.css";
import tabsStyles from "../../../../apps/web/src/features/collection/components/fragrance-card-tabs/fragrance-card-tabs.module.css";
import { getDiaryLossWarning } from "../../../../apps/web/src/features/diary/helpers/get-diary-loss-warning";
import webGlobals from "../../../../apps/web/src/styles/globals.css?inline";
import { Button } from "../../../../apps/web/src/ui/button";
import { ArrowLeftIcon, BinIcon, PencilIcon } from "../../../../apps/web/src/ui/icons";
import { IndexTabs } from "../../../../apps/web/src/ui/index-tabs";
import { Message } from "../../../../apps/web/src/ui/message";
import { ConfirmPopover } from "../../../../apps/web/src/ui/popover";
import { TooltipTrigger } from "../../../../apps/web/src/ui/tooltip-trigger";
import type { Values } from "../types";
import { useExploration } from "../use-exploration";
import { STAMPS, STRESS_CASES, type LabStamp } from "./mock-stamps";
import "./card-actions.css";

const TABS = [
  { id: "diary", label: "Diary" },
  { id: "log", label: "Log" },
] as const;

const FAKE_DELETE_MS = 900;

type Tab = (typeof TABS)[number]["id"];

type Show = "hover" | "pressed" | "focus";

type Deletion = "idle" | "confirming" | "deleting" | "failed";

const SHOWN: Partial<Record<string, Show>> = { hover: "hover", pressed: "pressed", focus: "focus" };

const DELETIONS: Partial<Record<string, Deletion>> = { confirm: "confirming", deleting: "deleting", error: "failed" };

function oklabLightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  return 0.2104542553 * Math.cbrt(l) + 0.793617785 * Math.cbrt(m) - 0.0040720468 * Math.cbrt(s);
}

function bandColour(values: Values, stamp: LabStamp, isLight: boolean) {
  if (!isLight) {
    return `color-mix(in srgb, ${stamp.background} 30%, var(--color-surface))`;
  }

  return values.band === "Paper" ? "var(--color-surface-paper)" : "var(--color-surface)";
}

function useWebTokens() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = webGlobals;
    document.head.append(style);
    return () => style.remove();
  }, []);
}

function StampDrawing({ stamp }: { stamp: LabStamp }) {
  return (
    <svg className="ca-stamp" viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`} role="img" aria-label={`${stamp.brand} ${stamp.name} stamp`}>
      <path d={STAMP_OUTLINE_PATH} fill={stamp.background} />
      <image href={stamp.photo} x="80" y="140" width="260" height="390" />
      <g fill={stamp.ink} style={{ fontFamily: "var(--font-family-serif)" }}>
        <text x="32" y="62" fontSize="32">
          {stamp.brand}
        </text>
        <text x="32" y="98" fontSize="24">
          {stamp.name}
        </text>
        <text x="32" y="566" fontSize="20">
          Oct 22, 2026
        </text>
      </g>
    </svg>
  );
}

type KeyProps = PropsWithChildren<
  Pick<AriaButtonProps, "isDisabled" | "onPress"> & {
    ref?: Ref<HTMLButtonElement>;
    label: string;
    kind: "back" | "edit" | "delete";
  }
>;

function Key({ ref, label, kind, children, ...props }: KeyProps) {
  return (
    <TooltipTrigger label={label} placement="bottom">
      <AriaButton {...props} ref={ref} aria-label={label} className={`ca-key ca-key--${kind}`}>
        <span className="ca-key__icon">{children}</span>
      </AriaButton>
    </TooltipTrigger>
  );
}

type PaperKeysProps = {
  entries: number;
  initialDeletion: Deletion;
};

function PaperKeys({ entries, initialDeletion }: PaperKeysProps) {
  const [deletion, setDeletion] = useState<Deletion>(initialDeletion);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const isDeleting = deletion === "deleting";
  const lossWarning = getDiaryLossWarning(entries);

  function confirmDelete() {
    setDeletion("deleting");
    window.setTimeout(() => setDeletion("idle"), FAKE_DELETE_MS);
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !isDeleting) {
      setDeletion("idle");
    }
  }

  return (
    <div className="ca-actions">
      <Key kind="back" label="Back to collection">
        <ArrowLeftIcon />
      </Key>
      <Key kind="edit" label="Edit stamp">
        <PencilIcon />
      </Key>
      <Key ref={deleteRef} kind="delete" label="Delete stamp" isDisabled={isDeleting} onPress={() => setDeletion("confirming")}>
        <BinIcon />
      </Key>
      <ConfirmPopover
        triggerRef={deleteRef}
        isOpen={deletion !== "idle"}
        title="Delete this stamp?"
        placement="bottom end"
        actions={
          <>
            <Button variant="secondary" isDisabled={isDeleting} onPress={() => setDeletion("idle")}>
              Cancel
            </Button>
            <Button isPending={isDeleting} onPress={confirmDelete}>
              Delete
            </Button>
          </>
        }
        onOpenChange={handleOpenChange}
      >
        {lossWarning && <p>{lossWarning}</p>}
        <p>This can&apos;t be undone.</p>
        {deletion === "failed" && <Message kind="alert">Could not delete this stamp. Please try again.</Message>}
      </ConfirmPopover>
    </div>
  );
}

type CardProps = {
  stamp: LabStamp;
  values: Values;
  look?: "today";
  show?: Show;
  initialTab?: Tab;
  initialDeletion?: Deletion;
};

function TodayButtons() {
  return (
    <div className="ca-today">
      <button type="button" className="ca-today__button" aria-label="Close">
        <ArrowLeftIcon />
      </button>
      <button type="button" className="ca-today__button" aria-label="Edit stamp">
        <PencilIcon />
      </button>
    </div>
  );
}

function Card({ stamp, values, look, show, initialTab = "diary", initialDeletion = "idle" }: CardProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const isLight = look !== "today" && oklabLightness(stamp.background) >= Number(values.threshold);
  const cardStyle = {
    "--fragrance-card-band-colour": bandColour(values, stamp, isLight),
    "--fragrance-card-stamp-ratio": STAMP_HEIGHT / STAMP_WIDTH,
  } as CSSProperties;

  return (
    <div className="ca-panel">
      <article
        className={`${cardStyles.card} ca-card`}
        style={cardStyle}
        data-light={isLight ? "" : undefined}
        data-show={show}
        aria-label={stamp.name}
      >
        <div className={`${cardStyles.band} ca-band`} />
        <div className={cardStyles.stamp}>
          <StampDrawing stamp={stamp} />
        </div>
        <header className={cardStyles.header}>
          <h1 className={cardStyles.name}>{stamp.name}</h1>
          <p className={cardStyles.brand}>
            {stamp.brand}
            {stamp.concentration && ` · ${stamp.concentration}`}
          </p>
        </header>
        {look === "today" ? <TodayButtons /> : <PaperKeys entries={stamp.entries} initialDeletion={initialDeletion} />}
        <div className={tabsStyles.tabs}>
          <IndexTabs label="Fragrance sections" options={[...TABS]} selectedId={tab} onSelect={setTab}>
            <p className="ca-placeholder">{tab === "diary" ? `Write about ${stamp.name}…` : "No wears logged yet."}</p>
          </IndexTabs>
        </div>
      </article>
    </div>
  );
}

function Stress({ values }: { values: Values }) {
  return (
    <div className="ca-stress">
      {STRESS_CASES.map((stressCase) => (
        <section key={stressCase.label} className="ca-stress__case" data-narrow={stressCase.isNarrow ? "" : undefined}>
          <h2 className="ca-stress__label">{stressCase.label}</h2>
          <Card stamp={stressCase.stamp} values={values} />
        </section>
      ))}
    </div>
  );
}

function CompareWithToday({ values }: { values: Values }) {
  return (
    <div className="ca-grid ca-grid--pairs">
      {STAMPS.slice(1, 3).flatMap((stamp) => [
        <section key={`${stamp.name} today`} className="ca-stress__case">
          <h2 className="ca-stress__label">{stamp.name} · today in the app</h2>
          <Card stamp={stamp} values={values} look="today" />
        </section>,
        <section key={`${stamp.name} ruled`} className="ca-stress__case">
          <h2 className="ca-stress__label">{stamp.name} · Ruled</h2>
          <Card stamp={stamp} values={values} />
        </section>,
      ])}
    </div>
  );
}

export default function CardActionsPage() {
  const { current, values, key } = useExploration("card-actions");
  const deletion = DELETIONS[current];
  const stamps = deletion ? STAMPS.slice(0, 1) : STAMPS;

  useWebTokens();

  if (current === "today") {
    return (
      <main key={key} className="ca-page">
        <CompareWithToday values={values} />
      </main>
    );
  }

  if (current === "stress") {
    return (
      <main key={key} className="ca-page">
        <Stress values={values} />
      </main>
    );
  }

  return (
    <main key={key} className="ca-page">
      <div className="ca-grid">
        {stamps.map((stamp) => (
          <Card
            key={stamp.name}
            stamp={stamp}
            values={values}
            show={SHOWN[current]}
            initialTab={current === "log" ? "log" : "diary"}
            initialDeletion={deletion}
          />
        ))}
      </div>
    </main>
  );
}
