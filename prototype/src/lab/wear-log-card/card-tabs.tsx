import { Suspense, type CSSProperties } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { ButtonLink } from "@/ui/button-link";
import { ScendDiary } from "@/features/diary/scend-diary";
import { useExploration } from "../use-exploration";
import { History } from "@/features/wear-log/history";
import { NEW_WEAR_PATH, groupByDay, useStampsById, useWearLog } from "@/features/wear-log/shared";
import "@/features/wear-log/wear-log.css";
import { Wave } from "@/components/site-header/nav-mark";
import { DiaryWears } from "./diary-wears";
import { PostmarkWears } from "./postmark-wears";
import "./card-tabs.css";

type CardTabsProps = {
  stamp: Pick<Stamp, "id" | "fragrance">;
};

const STAMP_WIDTH_REM = 6;
const LAYER_SPREAD = 0.15;

type WearLogTabProps = CardTabsProps & { version: string };

function WearLogTab({ stamp, version }: WearLogTabProps) {
  const { byId } = useStampsById();
  const log = useWearLog();
  const wears = log.wears.filter((wear) => wear.stampIds.includes(stamp.id));
  const days = groupByDay(wears);

  return (
    <div className="card-wears">
      <ButtonLink href={`${NEW_WEAR_PATH}?fragrance=${stamp.id}`}>
        Log a wear
      </ButtonLink>
      {/* The wears API has no per-stamp filter, so this filters the loaded pages; older ones load as you scroll, as on History. */}
      {version === "strip" && (
        <History log={{ ...log, days }} byId={byId} stampWidth={STAMP_WIDTH_REM} spread={LAYER_SPREAD} cardStampId={stamp.id} />
      )}
      {version === "postmarks" && <PostmarkWears log={log} days={days} byId={byId} cardStampId={stamp.id} />}
      {version === "diary" && <DiaryWears log={log} days={days} byId={byId} cardStampId={stamp.id} />}
    </div>
  );
}

const TABS = [
  { id: "diary", label: "Scend diary" },
  { id: "wear-log", label: "Wear log" },
];

export function CardTabs({ stamp }: CardTabsProps) {
  const { current, values, key } = useExploration("wear-log-card");
  const style = {
    "--strip-height": `${values.height ?? 3.25}rem`,
    "--strip-stub": `${values.stub ?? 4.5}rem`,
    "--strip-stamp": `${values.stamp ?? 2.5}rem`,
    "--postmark-size": `${values.mark ?? 5.5}rem`,
    "--postmark-tilt": `${values.tilt ?? 6}deg`,
    "--diary-wear-gap": `${values.gap ?? 1.5}rem`,
  } as CSSProperties;

  return (
    <Tabs className="card-tabs" data-style={current} data-ink={values.ink} style={style}>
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
      <TabPanel id="diary" className="card-tabs__panel">
        <ScendDiary stamp={stamp} />
      </TabPanel>
      <TabPanel id="wear-log" className="card-tabs__panel">
        <Suspense fallback={null}>
          <WearLogTab key={key} stamp={stamp} version={current} />
        </Suspense>
      </TabPanel>
    </Tabs>
  );
}
