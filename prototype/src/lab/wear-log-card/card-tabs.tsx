import { Suspense, type CSSProperties } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { ButtonLink } from "@/ui/button-link";
import { ScendDiary } from "@/features/diary/scend-diary";
import { useExploration } from "../use-exploration";
import { DayGroup, WearItem } from "@/features/wear-log/parts";
import { LoadMore, NEW_WEAR_PATH, groupByDay, useStampsById, useWearLog } from "@/features/wear-log/shared";
import "@/features/wear-log/wear-log.css";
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

export function CardTabs({ stamp }: CardTabsProps) {
  const { current, values, key } = useExploration("wear-log-card");
  const style = {
    "--tabs-dash": `${values.dash ?? 1}rem`,
    "--tabs-active-dash": `${values.activeDash ?? 2}rem`,
    "--tabs-gap": `${values.gap ?? 1.5}rem`,
    "--tabs-line": `${values.thickness ?? 2}px`,
    "--tabs-size": `${values.size ?? 0.875}rem`,
    "--tabs-radius": `${values.radius ?? 24}px`,
  } as CSSProperties;

  return (
    <Tabs key={key} className="card-tabs" data-style={current} data-fill={values.fill} style={style}>
      <TabList className="card-tabs__list" aria-label="Fragrance sections">
        <Tab id="wear-log" className="card-tabs__tab">
          Wear log
        </Tab>
        <Tab id="diary" className="card-tabs__tab">
          Scend diary
        </Tab>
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
