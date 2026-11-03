import { Suspense, type CSSProperties } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { ButtonLink } from "@/ui/button-link";
import { WEAR_LOG_PATH } from "../app-nav/app-nav";
import { Diary, type DiaryAttributes } from "../scend-diary/scend-diary";
import { SCENARIOS } from "../scend-diary/scenarios";
import { useExploration } from "../use-exploration";
import { MOCK_WEARS } from "../wear-log/mock-wears";
import { DayGroup, WearItem } from "../wear-log/parts";
import { groupByDay, useStampsById } from "../wear-log/shared";
import "../wear-log/wear-log.css";
import "./card-tabs.css";

const DIARY_ATTRIBUTES: DiaryAttributes = {
  style: {
    "--diary-entry-gap": "2rem",
    "--diary-photo-height": "12rem",
    "--diary-photo-gap": "6px",
    "--diary-photo-radius": "6px",
  } as CSSProperties,
  "data-date-style": "Muted",
};

type CardTabsProps = {
  stamp: Pick<Stamp, "id" | "fragrance">;
};

function WearLogTab({ stamp }: CardTabsProps) {
  const { byId } = useStampsById();
  const days = groupByDay(MOCK_WEARS.filter((wear) => wear.stampIds.includes(stamp.id)));

  return (
    <div className="card-wears">
      <ButtonLink href={`${WEAR_LOG_PATH}?fragrance=${stamp.id}`}>
        Log a wear
      </ButtonLink>
      {days.map((day) => (
        <DayGroup key={day.date} day={day}>
          {day.wears.map((wear) => (
            <WearItem key={wear.id} wear={wear} byId={byId} answerStyle="line" cardStampId={stamp.id} />
          ))}
        </DayGroup>
      ))}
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
        <Diary attributes={DIARY_ATTRIBUTES} scenario={SCENARIOS.default!} fragranceName={stamp.fragrance.name} />
      </TabPanel>
    </Tabs>
  );
}
