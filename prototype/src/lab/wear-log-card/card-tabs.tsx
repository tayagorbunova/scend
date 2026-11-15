import { Suspense } from "react";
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

function LogPrompt({ stampId }: { stampId: string }) {
  return (
    <p className="card-wears__prompt">
      Wearing it today?{" "}
      <Link className="card-wears__track" href={`${NEW_WEAR_PATH}?fragrance=${stampId}`} render={renderNextLink}>
        Log it
      </Link>
    </p>
  );
}

// An empty ticket for today at the top of the log: the stub carries today's date, the body asks.
function TodayTicket({ stampId }: { stampId: string }) {
  const today = new Date();

  return (
    <li className="wl-pm__wear tk card-today">
      <span className="tk-paper" aria-hidden="true" />
      <span className="wl-pm__body">
        <LogPrompt stampId={stampId} />
      </span>
      <span className="tk-edge" aria-hidden="true">
        <span className="tk-date">
          <span className="tk-date__day">{today.getDate()}</span>
          <span className="tk-date__month">{today.toLocaleDateString("en-GB", { month: "short" })}</span>
        </span>
      </span>
    </li>
  );
}

type WearLogTabProps = CardTabsProps & { hint: string };

function WearLogTab({ stamp, hint }: WearLogTabProps) {
  const { byId } = useStampsById();
  const log = useWearLog();
  const days = groupByDay(log.wears.filter((wear) => wear.stampIds.includes(stamp.id)));

  return (
    <div className="card-wears" data-hint={hint}>
      {hint !== "ticket" && <LogPrompt stampId={stamp.id} />}
      {/* The wears API has no per-stamp filter, so this filters the loaded pages; older ones load as you scroll, as on History. */}
      <History
        log={{ ...log, days }}
        byId={byId}
        stampWidth={STAMP_WIDTH_REM}
        spread={LAYER_SPREAD}
        cardStampId={stamp.id}
        lead={hint === "ticket" ? <TodayTicket stampId={stamp.id} /> : undefined}
      />
    </div>
  );
}

const TABS = [
  { id: "diary", label: "Diary" },
  { id: "wear-log", label: "Log" },
];

export function CardTabs({ stamp }: CardTabsProps) {
  const { current } = useExploration("wear-log-card");

  return (
    <Tabs className="card-tabs">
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
          <WearLogTab stamp={stamp} hint={current} />
        </Suspense>
      </TabPanel>
    </Tabs>
  );
}
