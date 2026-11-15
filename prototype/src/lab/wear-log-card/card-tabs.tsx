import { Suspense, type CSSProperties } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { ButtonLink } from "@/ui/button-link";
import { ScendDiary } from "@/features/diary/scend-diary";
import { useExploration } from "../use-exploration";
import { DayGroup, WearItem } from "@/features/wear-log/parts";
import { LoadMore, NEW_WEAR_PATH, groupByDay, useStampsById, useWearLog } from "@/features/wear-log/shared";
import "@/features/wear-log/wear-log.css";
import { Wave } from "@/components/site-header/nav-mark";
import "./card-tabs.css";

type CardTabsProps = {
  stamp: Pick<Stamp, "id" | "fragrance">;
};

function WearLogTab({ stamp }: CardTabsProps) {
  const { byId } = useStampsById();
  const log = useWearLog();
  const days = groupByDay(log.wears.filter((wear) => wear.stampIds.includes(stamp.id)));

  return (
    <div className="card-wears">
      <ButtonLink href={`${NEW_WEAR_PATH}?fragrance=${stamp.id}`}>
        Log a wear
      </ButtonLink>
      {days.map((day) => (
        <DayGroup key={day.date} day={day}>
          {day.wears.map((wear) => (
            <WearItem key={wear.id} wear={wear} byId={byId} answerStyle="line" cardStampId={stamp.id} />
          ))}
        </DayGroup>
      ))}
      {/* The wears API has no per-stamp filter, so older pages load as you scroll, as on History. */}
      <LoadMore hasMore={log.hasMore} status={log.more} onLoadMore={log.loadMore} onRetry={log.retryMore} />
    </div>
  );
}

const TABS = [
  { id: "wear-log", label: "Wear log" },
  { id: "diary", label: "Scend diary" },
];

export function CardTabs({ stamp }: CardTabsProps) {
  const { current, values, key } = useExploration("wear-log-card");
  const style = {
    "--nav-dash": `${values.dash ?? 1.25}rem`,
    "--nav-current-dash": `${values.currentDash ?? 1.75}rem`,
    "--nav-dash-ratio": (Number(values.dash ?? 1.25) / Number(values.currentDash ?? 1.75)).toString(),
    "--tabs-weight": `${values.weight ?? 1.75}`,
    "--tabs-gap": `${values.gap ?? 1.5}rem`,
    "--tabs-size": `${values.size ?? 0.75}rem`,
    "--tabs-tracking": `${values.tracking ?? 0.12}em`,
    "--tabs-ink-depth": `${values.depth ?? 20}%`,
    "--tabs-dot-spacing": `${values.spacing ?? 4}px`,
    "--tabs-dot": `${values.dot ?? 1.5}px`,
  } as CSSProperties;

  return (
    <Tabs key={key} className="card-tabs" data-style={current} data-tint={values.tint} style={style}>
      <TabList className="card-tabs__list" aria-label="Fragrance sections">
        {TABS.map((tab) => (
          <Tab key={tab.id} id={tab.id} className="card-tabs__tab">
            <span className="nav-slot" aria-hidden="true">
              <Wave className="nav-wave" />
            </span>
            <span className="card-tabs__label">{tab.label}</span>
          </Tab>
        ))}
      </TabList>
      <TabPanel id="wear-log" className="card-tabs__panel">
        <Suspense fallback={null}>
          <WearLogTab stamp={stamp} />
        </Suspense>
      </TabPanel>
      <TabPanel id="diary" className="card-tabs__panel">
        <ScendDiary stamp={stamp} />
      </TabPanel>
    </Tabs>
  );
}
