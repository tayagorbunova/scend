import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useEffect, useState, type CSSProperties } from "react";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { ArrowLeftIcon, BinIcon, PencilIcon } from "@/ui/icons";
import amberSquare from "../../../sample-photos/amber-square.png";
import blueColumn from "../../../sample-photos/blue-column.png";
import greenApothecary from "../../../sample-photos/green-apothecary.png";
import lavenderFacet from "../../../sample-photos/lavender-facet.png";
import roseFlask from "../../../sample-photos/rose-flask.png";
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

type LabStamp = {
  name: string;
  brand: string;
  concentration: string;
  background: string;
  ink: string;
  photo: string;
};

const STAMPS: LabStamp[] = [
  { name: "Replica Jazz Club", brand: "Maison Margiela", concentration: "Eau de Toilette", background: "#ffffff", ink: "#2f6b2a", photo: greenApothecary },
  { name: "Fleur de Peau", brand: "Diptyque", concentration: "Eau de Parfum", background: "#f3ead8", ink: "#8a5a2b", photo: amberSquare },
  { name: "Rose Prick", brand: "Tom Ford", concentration: "Eau de Parfum", background: "#f4d6e1", ink: "#a3375f", photo: lavenderFacet },
  { name: "Coco Mademoiselle", brand: "Chanel", concentration: "Eau de Parfum", background: "#e0458b", ink: "#ffffff", photo: roseFlask },
  { name: "Shalimar", brand: "Guerlain", concentration: "Eau de Parfum", background: "#2e3d78", ink: "#ffffff", photo: blueColumn },
];

const DEFAULT_LIGHT_FROM = 0.88;

const BLUSH = { "Blush 100": "var(--blush-100)", "Blush 200": "var(--blush-200)", "Blush 300": "var(--blush-300)" };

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

function mixWithWhite(hex: string, percent: number) {
  return `color-mix(in srgb, ${hex} ${percent}%, var(--color-surface))`;
}

function bandColour(version: string, values: Values, stamp: LabStamp, isLight: boolean) {
  if (version === "blush-floor") {
    return `color-mix(in srgb, ${stamp.background} ${values.mix}%, ${BLUSH[values.base as keyof typeof BLUSH]})`;
  }

  if (!isLight) {
    return mixWithWhite(stamp.background, 30);
  }

  if (version === "stamp-ink") {
    return oklabLightness(stamp.ink) >= DEFAULT_LIGHT_FROM ? "var(--blush-200)" : mixWithWhite(stamp.ink, Number(values.inkMix));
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

function PaperKeys() {
  return (
    <nav className="ca-actions">
      <button type="button" className="ca-key ca-back" aria-label="Collection">
        <ArrowLeftIcon />
      </button>
      <button type="button" className="ca-key" aria-label="Edit">
        <PencilIcon />
      </button>
      <button type="button" className="ca-key ca-key--danger" aria-label="Delete">
        <BinIcon />
      </button>
    </nav>
  );
}

type CardProps = {
  stamp: LabStamp;
  version: string;
  values: Values;
};

function Card({ stamp, version, values }: CardProps) {
  const [tab, setTab] = useState<Tab>("diary");
  const lightFrom = typeof values.threshold === "number" ? values.threshold : DEFAULT_LIGHT_FROM;
  const isLight = oklabLightness(stamp.background) >= lightFrom;
  const cardStyle = {
    "--fragrance-card-band-colour": bandColour(version, values, stamp, isLight),
    "--fragrance-card-stamp-ratio": STAMP_HEIGHT / STAMP_WIDTH,
  } as CSSProperties;

  return (
    <div className="ca-panel">
      <article
        className={`${cardStyles.card} ca-card`}
        style={cardStyle}
        data-version={version}
        data-light={isLight ? "" : undefined}
        aria-label={stamp.name}
      >
        <div className={`${cardStyles.band} ca-band`} />
        <div className={cardStyles.stamp}>
          <StampDrawing stamp={stamp} />
        </div>
        <header className={cardStyles.header}>
          <h1 className={cardStyles.name}>{stamp.name}</h1>
          <p className={cardStyles.brand}>
            {stamp.brand} · {stamp.concentration}
          </p>
        </header>
        <PaperKeys />
        <div className={tabsStyles.tabs}>
          <IndexTabs label="Fragrance sections" options={[...TABS]} selectedId={tab} onSelect={setTab}>
            <p className="ca-placeholder">Write about {stamp.name}…</p>
          </IndexTabs>
        </div>
      </article>
    </div>
  );
}

export default function CardActionsPage() {
  const { current, values, key } = useExploration("card-actions");

  useWebTokens();

  return (
    <main className="ca-page">
      <div key={key} className="ca-grid">
        {STAMPS.map((stamp) => (
          <Card key={stamp.name} stamp={stamp} version={current} values={values} />
        ))}
      </div>
    </main>
  );
}
