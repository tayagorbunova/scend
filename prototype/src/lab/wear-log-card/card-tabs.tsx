import { Suspense, useRef, useState, type CSSProperties } from "react";
import { Tab, TabList, TabPanel, Tabs, type Key } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { ButtonLink } from "@/ui/button-link";
import { ScendDiary } from "@/features/diary/scend-diary";
import { useExploration } from "../use-exploration";
import { History } from "@/features/wear-log/history";
import { NEW_WEAR_PATH, groupByDay, useStampsById, useWearLog } from "@/features/wear-log/shared";
import "@/features/wear-log/wear-log.css";
import { Wave } from "@/components/site-header/nav-mark";
import { FolderLine, type FolderShape } from "./folder-line";
import "./card-tabs.css";

type CardTabsProps = {
  stamp: Pick<Stamp, "id" | "fragrance">;
};

const STAMP_WIDTH_REM = 6;
const LAYER_SPREAD = 0.15;

function WearLogTab({ stamp }: CardTabsProps) {
  const { byId } = useStampsById();
  const log = useWearLog();
  const days = groupByDay(log.wears.filter((wear) => wear.stampIds.includes(stamp.id)));

  return (
    <div className="card-wears">
      <ButtonLink href={`${NEW_WEAR_PATH}?fragrance=${stamp.id}`}>
        Log a wear
      </ButtonLink>
      {/* The wears API has no per-stamp filter, so this filters the loaded pages; older ones load as you scroll, as on History. */}
      <History log={{ ...log, days }} byId={byId} stampWidth={STAMP_WIDTH_REM} spread={LAYER_SPREAD} cardStampId={stamp.id} />
    </div>
  );
}

const TABS = [
  { id: "diary", label: "Scend diary" },
  { id: "wear-log", label: "Wear log" },
];

const FOLDER_VERSIONS = ["folder", "manila", "files"];

export function CardTabs({ stamp }: CardTabsProps) {
  const { current, values, key } = useExploration("wear-log-card");
  const listRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Key>("diary");
  const isFolder = FOLDER_VERSIONS.includes(current);
  const shape: FolderShape = {
    lift: Number(values.lift ?? 6),
    radius: Number(values.radius ?? 8),
    slant: Number(values.slant ?? 0),
    foot: Number(values.foot ?? 8),
    pad: Number(values.pad ?? 14),
    everyTab: current === "files",
    drop: Number(values.drop ?? 5),
  };
  const style = {
    ...(values.gap !== undefined && { "--tabs-gap": `${values.gap}rem` }),
    "--folder-weight": `${values.weight ?? 1.5}px`,
  } as CSSProperties;

  return (
    <Tabs
      className="card-tabs"
      data-style={current}
      data-mark={isFolder ? values.mark : "Wave"}
      style={style}
      selectedKey={selected}
      onSelectionChange={setSelected}
    >
      <div className="card-tabs__bar">
        <TabList ref={listRef} className="card-tabs__list" aria-label="Fragrance sections">
          {TABS.map((tab) => (
            <Tab key={tab.id} id={tab.id} className="card-tabs__tab" data-tab-id={tab.id}>
              <span className="nav-slot" aria-hidden="true">
                <Wave className="nav-wave" />
              </span>
              <span className="card-tabs__label">{tab.label}</span>
            </Tab>
          ))}
        </TabList>
        {isFolder && <FolderLine key={key} listRef={listRef} selected={String(selected)} shape={shape} />}
      </div>
      <TabPanel id="diary" className="card-tabs__panel">
        <ScendDiary stamp={stamp} />
      </TabPanel>
      <TabPanel id="wear-log" className="card-tabs__panel">
        <Suspense fallback={null}>
          <WearLogTab stamp={stamp} />
        </Suspense>
      </TabPanel>
    </Tabs>
  );
}
