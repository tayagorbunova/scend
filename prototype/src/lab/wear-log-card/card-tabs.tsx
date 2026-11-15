import { Suspense, type CSSProperties } from "react";
import { Link, SelectionIndicator, Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { renderNextLink } from "@/ui/next-link";
import { ScendDiary } from "@/features/diary/scend-diary";
import { useExploration } from "../use-exploration";
import { History } from "@/features/wear-log/history";
import { NEW_WEAR_PATH, groupByDay, useStampsById, useWearLog } from "@/features/wear-log/shared";
import "@/features/wear-log/wear-log.css";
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
      <p className="card-wears__prompt">
        Wearing it today?{" "}
        <Link className="card-wears__track" href={`${NEW_WEAR_PATH}?fragrance=${stamp.id}`} render={renderNextLink}>
          Track it
        </Link>
      </p>
      {/* The wears API has no per-stamp filter, so this filters the loaded pages; older ones load as you scroll, as on History. */}
      <History log={{ ...log, days }} byId={byId} stampWidth={STAMP_WIDTH_REM} spread={LAYER_SPREAD} cardStampId={stamp.id} />
    </div>
  );
}

const TABS = [
  { id: "diary", label: "Scend diary" },
  { id: "wear-log", label: "Wear log" },
];

export function CardTabs({ stamp }: CardTabsProps) {
  const { values } = useExploration("wear-log-card");
  const style = {
    "--index-height": `${values.height ?? 2.25}rem`,
    "--index-pad": `${values.pad ?? 1.25}rem`,
    "--index-drop": `${values.drop ?? 0.25}rem`,
    "--index-radius": `${values.radius ?? 6}px`,
  } as CSSProperties;

  return (
    <Tabs className="card-tabs" data-others={values.others} data-font={values.font ?? "Mono"} style={style}>
      <TabList className="card-tabs__list" aria-label="Fragrance sections">
        {TABS.map((tab) => (
          <Tab key={tab.id} id={tab.id} className="card-tabs__tab">
            <SelectionIndicator className="card-tabs__sheet" />
            <span className="card-tabs__label">{tab.label}</span>
          </Tab>
        ))}
      </TabList>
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
