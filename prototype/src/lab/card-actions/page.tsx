import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useEffect, useState, type CSSProperties } from "react";
import { Button, Menu, MenuItem, MenuTrigger, Popover } from "react-aria-components";
import stampPicture from "@/fake-api/seed/images/ab3fdfc7-f4e4-4788-a2c7-7e75ccdcf251.webp";
import { ArrowLeftIcon, BinIcon, ChevronDownIcon, PencilIcon } from "@/ui/icons";
import cardStyles from "../../../../apps/web/src/features/collection/components/fragrance-card/fragrance-card.module.css";
import tabsStyles from "../../../../apps/web/src/features/collection/components/fragrance-card-tabs/fragrance-card-tabs.module.css";
import webGlobals from "../../../../apps/web/src/styles/globals.css?inline";
import { IndexTabs } from "../../../../apps/web/src/ui/index-tabs";
import type { Values } from "../types";
import { useExploration } from "../use-exploration";
import "./card-actions.css";

const TABS = [
  { id: "diary", label: "Diary" },
  { id: "log", label: "Log" },
] as const;

type Tab = (typeof TABS)[number]["id"];

type VersionProps = {
  values: Values;
};

function useWebTokens() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = webGlobals;
    document.head.append(style);
    return () => style.remove();
  }, []);
}

function Typed({ values }: VersionProps) {
  const style = { "--ca-size": `${values.size}px`, "--ca-gap": `${values.gap}px` } as CSSProperties;

  return (
    <nav className="ca-actions ca-typed" data-layout={values.layout} data-underline={values.underline} style={style}>
      <button type="button" className="ca-word ca-back">
        ← back
      </button>
      <button type="button" className="ca-word">
        edit
      </button>
      <button type="button" className="ca-word ca-word--danger">
        delete
      </button>
    </nav>
  );
}

function PaperKeys({ values }: VersionProps) {
  const style = {
    "--ca-key-height": `${values.height}px`,
    "--ca-key-paper": `${values.paper}%`,
    "--ca-key-radius": `${values.radius}px`,
  } as CSSProperties;
  const showIcon = values.labels !== "Words";
  const showWord = values.labels !== "Icons";

  return (
    <nav className="ca-actions ca-keys" data-labels={values.labels} data-layout={values.layout} style={style}>
      <button type="button" className="ca-key ca-back" aria-label={showWord ? undefined : "Collection"}>
        {showIcon && <ArrowLeftIcon />}
        {showWord && "Collection"}
      </button>
      <button type="button" className="ca-key" aria-label={showWord ? undefined : "Edit"}>
        {showIcon && <PencilIcon />}
        {showWord && "Edit"}
      </button>
      <button type="button" className="ca-key ca-key--danger" aria-label={showWord ? undefined : "Delete"}>
        {showIcon && <BinIcon />}
        {showWord && "Delete"}
      </button>
    </nav>
  );
}

function HangingTabs({ values }: VersionProps) {
  const style = {
    "--ca-tab-depth": `${values.depth}px`,
    "--ca-tab-padding": `${values.padding}px`,
    "--ca-tab-radius": `${values.radius}px`,
  } as CSSProperties;

  return (
    <nav className="ca-actions ca-hanging" data-layout={values.layout} style={style}>
      <button type="button" className="ca-hang ca-back">
        ← back
      </button>
      <button type="button" className="ca-hang">
        edit
      </button>
      <button type="button" className="ca-hang ca-hang--danger">
        delete
      </button>
    </nav>
  );
}

function Tucked({ values }: VersionProps) {
  const isByStamp = values.place === "By the stamp";

  return (
    <nav className="ca-actions ca-tucked" data-layout={isByStamp ? "Split" : "Row"}>
      <button type="button" className="ca-quiet ca-back">
        {values.back === "Arrow + word" && <ArrowLeftIcon />}
        Collection
      </button>
      <MenuTrigger>
        <Button className="ca-more" data-trigger={values.trigger} aria-label="Stamp actions">
          {values.trigger === "Dots" ? (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="4" cy="10" r="1.6" />
              <circle cx="10" cy="10" r="1.6" />
              <circle cx="16" cy="10" r="1.6" />
            </svg>
          ) : (
            <>
              Stamp
              <ChevronDownIcon />
            </>
          )}
        </Button>
        <Popover className="ca-menu-popover" placement={isByStamp ? "bottom end" : "bottom start"} offset={6}>
          <Menu className="ca-menu">
            <MenuItem className="ca-menu__item">Edit stamp</MenuItem>
            <MenuItem className="ca-menu__item ca-menu__item--danger">Delete stamp</MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
    </nav>
  );
}

const VERSIONS = { typed: Typed, keys: PaperKeys, hanging: HangingTabs, tucked: Tucked };

export default function CardActionsPage() {
  const { current, values, key } = useExploration("card-actions");
  const [tab, setTab] = useState<Tab>("diary");
  const Actions = VERSIONS[current as keyof typeof VERSIONS];
  const cardStyle = {
    "--fragrance-card-band-source": "#e0458b",
    "--fragrance-card-stamp-ratio": STAMP_HEIGHT / STAMP_WIDTH,
  } as CSSProperties;

  useWebTokens();

  return (
    <main className="ca-page">
      <div className="ca-panel">
        <article className={cardStyles.card} style={cardStyle} aria-label="Coco Mademoiselle">
          <div className={cardStyles.band} />
          <div className={cardStyles.stamp}>
            <img className="ca-stamp" src={stampPicture} alt="Chanel Coco Mademoiselle stamp" />
          </div>
          <header className={cardStyles.header}>
            <h1 className={cardStyles.name}>Coco Mademoiselle</h1>
            <p className={cardStyles.brand}>Chanel · Eau de Parfum</p>
          </header>
          <Actions key={key} values={values} />
          <div className={tabsStyles.tabs}>
            <IndexTabs label="Fragrance sections" options={[...TABS]} selectedId={tab} onSelect={setTab}>
              <div className="ca-diary">
                <article className="ca-entry">
                  <p className="ca-entry__date">Dec 8</p>
                  <p>Wore it to the gallery opening. The rose stayed close all evening and got softer, almost powdery, by the time I left.</p>
                </article>
                <article className="ca-entry">
                  <p className="ca-entry__date">Nov 30</p>
                  <p>First proper wear. Bright and a little sharp at the start, then it settled into something warm.</p>
                </article>
              </div>
            </IndexTabs>
          </div>
        </article>
      </div>
    </main>
  );
}
